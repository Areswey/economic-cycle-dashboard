#!/usr/bin/env python3
import argparse
import csv
import io
import json
import math
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
import requests

ROOT = Path(__file__).resolve().parents[1]
CANDIDATES = ROOT / "research" / "candidates.json"
OUTPUT = ROOT / "research" / "results" / "backtest-results.json"
MOCK = ROOT / "src" / "mock" / "mock-cycle-data.js"
FRED_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv?id={series}"


def decide_result(auc, hit6m, events, false_signals, realtime_safe):
    if not realtime_safe:
        return "KEEP_PENDING"
    if auc is None:
        return "KEEP_PENDING"
    if auc < 0.70:
        return "REJECT"
    if auc >= 0.80 and hit6m is not None and hit6m >= 0.70 and events >= 4 and false_signals is not None and false_signals <= 1.5:
        return "VALIDATED_ENHANCEMENT"
    return "KEEP_PENDING"


def blank_view():
    return {
        "sampleStart": None,
        "sampleEnd": None,
        "eventsIncluded": 0,
        "auc": None,
        "prAuc": None,
        "brier": None,
        "hit3m": None,
        "hit6m": None,
        "hit12m": None,
        "medianLeadMonths": None,
        "falseSignalsPerDecade": None,
        "eventResults": []
    }


def blank_result(candidate, transform, kind, status, error):
    return {
        "indicatorId": candidate["id"],
        "transform": transform,
        "kind": kind,
        "runStatus": status,
        "decision": "KEEP_PENDING",
        "error": error,
        "series": [],
        "views": {"ALL_EVENTS": blank_view(), "ENDOGENOUS_ONLY": blank_view()}
    }


def load_candidates():
    with CANDIDATES.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def load_turning_points():
    text = MOCK.read_text(encoding="utf-8")
    rows = re.findall(r'\["([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*\[[^\]]*\],\s*(true|false)\]', text)
    if not rows:
        raise RuntimeError("project turningPoints benchmark not readable")
    return [
        {
            "id": row[0],
            "type": row[1],
            "date": month_start(row[2]),
            "exogenousShock": row[3] == "true"
        }
        for row in rows
    ]


def month_start(value):
    return pd.Timestamp(value).to_period("M").to_timestamp()


def fred_series(series):
    response = requests.get(FRED_URL.format(series=series), timeout=20)
    if response.status_code == 404:
        raise FileNotFoundError(series)
    if not response.ok:
        raise ConnectionError(f"FRED {response.status_code}")
    rows = list(csv.DictReader(io.StringIO(response.text)))
    if not rows:
        raise FileNotFoundError(series)
    date_key = rows[0].keys().__iter__().__next__()
    values = []
    for row in rows:
        raw = row.get(series)
        if raw in (None, "", "."):
            continue
        try:
            value = float(raw)
        except ValueError as exc:
            raise ValueError(f"invalid numeric value in {series}") from exc
        values.append((month_start(row[date_key]), value))
    if not values:
        raise ValueError(f"empty numeric values in {series}")
    frame = pd.DataFrame(values, columns=["date", series]).drop_duplicates("date").set_index("date").sort_index()
    return frame[series].resample("MS").last().ffill()


def base_series(candidate, cache):
    source = candidate["source"]
    if source == "BIS":
        raise ConnectionError("BIS API endpoint unavailable in fixed implementation")
    if source in ("FRED", "FRED/ALFRED"):
        return get_fred(candidate["series"], cache)
    if candidate["id"] == "real-policy-rate":
        fedfunds = get_fred("FEDFUNDS", cache)
        cpi = get_fred("CPIAUCSL", cache)
        inflation = 100 * (cpi / cpi.shift(12) - 1)
        return (fedfunds - inflation).dropna()
    if candidate["id"] == "real-m2-growth":
        real_m2 = get_fred("M2SL", cache) / get_fred("CPIAUCSL", cache)
        return real_m2.dropna()
    if candidate["id"] == "net-liquidity":
        walcl = get_fred("WALCL", cache)
        wtregen = get_fred("WTREGEN", cache)
        rrp = get_fred("RRPONTSYD", cache) * 1000
        return (walcl - wtregen - rrp).dropna()
    raise ValueError("unknown derived candidate")


def get_fred(series, cache):
    if series not in cache:
        cache[series] = fred_series(series)
    return cache[series]


def transform_series(raw, transform):
    if transform == "LEVEL":
        return raw
    if transform in ("12M_CHANGE", "4Q_CHANGE"):
        return raw - raw.shift(12)
    if transform == "6M_CHANGE":
        return raw - raw.shift(6)
    if transform == "YOY":
        return 100 * (raw / raw.shift(12) - 1)
    if transform == "6M_ANNUALIZED":
        return 100 * ((raw / raw.shift(6)) ** 2 - 1)
    if transform == "12M_ROLLING_SUM":
        return raw.rolling(12).sum()
    raise ValueError(f"unknown transform {transform}")


def target_frame(series, peaks):
    frame = pd.DataFrame({"value": series}).dropna()
    frame["target"] = 0
    frame["exogenousTarget"] = False
    for peak in peaks:
        start = peak["date"] - pd.DateOffset(months=12)
        mask = (frame.index >= start) & (frame.index <= peak["date"])
        frame.loc[mask, "target"] = 1
        if peak["exogenousShock"]:
            frame.loc[mask, "exogenousTarget"] = True
    return frame


def fit_walk_forward(frame, peaks):
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler

    rows = []
    for idx in range(120, len(frame)):
        current_date = frame.index[idx]
        train = frame.iloc[:idx].dropna(subset=["value", "target"])
        covered = count_train_peak_windows(train, peaks)
        if covered < 2 or train["target"].nunique() < 2:
            continue
        scaler = StandardScaler()
        x_train = scaler.fit_transform(train[["value"]])
        y_train = train["target"].astype(int).to_numpy()
        model = LogisticRegression(C=1.0, class_weight="balanced", solver="lbfgs", max_iter=1000)
        model.fit(x_train, y_train)
        probability = float(model.predict_proba(scaler.transform(frame.iloc[[idx]][["value"]]))[0, 1])
        rows.append({"date": current_date, "probability": probability, "target": int(frame.iloc[idx]["target"]), "exogenousTarget": bool(frame.iloc[idx]["exogenousTarget"])})
    return pd.DataFrame(rows).set_index("date") if rows else pd.DataFrame(columns=["probability", "target", "exogenousTarget"])


def count_train_peak_windows(train, peaks):
    count = 0
    last = train.index[-1]
    first = train.index[0]
    for peak in peaks:
        start = peak["date"] - pd.DateOffset(months=12)
        if first <= start and peak["date"] <= last:
            count += 1
    return count


def metrics(predictions, peaks, include_exogenous):
    if predictions.empty:
        return blank_view()
    view_predictions = predictions if include_exogenous else predictions[~predictions["exogenousTarget"]]
    eligible_peaks = [peak for peak in peaks if include_exogenous or not peak["exogenousShock"]]
    eligible_peaks = [peak for peak in eligible_peaks if peak["date"] in predictions.index or any((predictions.index >= peak["date"] - pd.DateOffset(months=12)) & (predictions.index <= peak["date"]))]
    event_results = []
    leads = []
    for peak in eligible_peaks:
        window = predictions[(predictions.index >= peak["date"] - pd.DateOffset(months=12)) & (predictions.index <= peak["date"])]
        if window.empty:
            continue
        if not include_exogenous and peak["exogenousShock"]:
            continue
        signals = window[window["probability"] >= 0.50]
        lead = None
        signal_date = None
        if not signals.empty:
            signal_date = signals.index[0]
            lead = month_diff(signal_date, peak["date"])
            leads.append(lead)
        event_results.append({
            "turningPointId": peak["id"],
            "signalDate": None if signal_date is None else signal_date.strftime("%Y-%m-%d"),
            "hit3m": has_signal(window, peak["date"], 3),
            "hit6m": has_signal(window, peak["date"], 6),
            "hit12m": has_signal(window, peak["date"], 12),
            "leadLagMonths": lead
        })
    signals = view_predictions[view_predictions["probability"] >= 0.50]
    false_signals = false_signal_count(signals.index, eligible_peaks)
    years = max((view_predictions.index[-1] - view_predictions.index[0]).days / 365.25, 1)
    return {
        "sampleStart": view_predictions.index[0].strftime("%Y-%m-%d") if not view_predictions.empty else None,
        "sampleEnd": view_predictions.index[-1].strftime("%Y-%m-%d") if not view_predictions.empty else None,
        "eventsIncluded": len(event_results),
        "auc": score_auc(view_predictions["target"], view_predictions["probability"]),
        "prAuc": score_pr_auc(view_predictions["target"], view_predictions["probability"]),
        "brier": round_float(np.mean((view_predictions["probability"] - view_predictions["target"]) ** 2)),
        "hit3m": rate(event_results, "hit3m"),
        "hit6m": rate(event_results, "hit6m"),
        "hit12m": rate(event_results, "hit12m"),
        "medianLeadMonths": None if not leads else int(np.median(leads)),
        "falseSignalsPerDecade": round_float(false_signals / years * 10),
        "eventResults": event_results
    }


def has_signal(window, peak_date, months):
    start = peak_date - pd.DateOffset(months=months)
    return bool((window[(window.index >= start) & (window.index <= peak_date)]["probability"] >= 0.50).any())


def false_signal_count(signal_dates, peaks):
    if len(signal_dates) == 0:
        return 0
    episodes = []
    current = [signal_dates[0], signal_dates[0]]
    for date in signal_dates[1:]:
        if month_diff(current[1], date) <= 2:
            current[1] = date
        else:
            episodes.append(tuple(current))
            current = [date, date]
    episodes.append(tuple(current))
    count = 0
    for start, end in episodes:
        overlaps = any(end >= peak["date"] - pd.DateOffset(months=12) and start <= peak["date"] for peak in peaks)
        if not overlaps:
            count += 1
    return count


def month_diff(start, end):
    return (start.year - end.year) * 12 + (start.month - end.month)


def rate(rows, key):
    return None if not rows else round_float(sum(1 for row in rows if row[key]) / len(rows))


def score_auc(y_true, y_score):
    values = pd.DataFrame({"y": y_true, "s": y_score}).dropna()
    if values["y"].nunique() < 2:
        return None
    positives = values[values["y"] == 1]["s"].to_numpy()
    negatives = values[values["y"] == 0]["s"].to_numpy()
    total = len(positives) * len(negatives)
    wins = sum((positives[:, None] > negatives).sum(axis=1)) + 0.5 * sum((positives[:, None] == negatives).sum(axis=1))
    return round_float(wins / total)


def score_pr_auc(y_true, y_score):
    values = pd.DataFrame({"y": y_true, "s": y_score}).dropna().sort_values("s", ascending=False)
    if values["y"].sum() == 0:
        return None
    tp = values["y"].cumsum()
    recall = tp / values["y"].sum()
    precision = tp / np.arange(1, len(values) + 1)
    return round_float(np.trapezoid(precision, recall))


def round_float(value):
    if value is None or not math.isfinite(float(value)):
        return None
    return round(float(value), 4)


def realtime_safe(candidate):
    return candidate["source"] not in ("BIS",) and candidate["id"] not in ("credit-to-gdp-gap", "dsr")


def run_candidate(candidate, transform, kind, peaks, cache):
    try:
        raw = base_series(candidate, cache)
        series = transform_series(raw, transform).replace([np.inf, -np.inf], np.nan).dropna()
    except FileNotFoundError as exc:
        return blank_result(candidate, transform, kind, "SERIES_NOT_FOUND", str(exc))
    except (ConnectionError, requests.RequestException) as exc:
        return blank_result(candidate, transform, kind, "SOURCE_UNAVAILABLE", str(exc))
    except Exception as exc:
        return blank_result(candidate, transform, kind, "INVALID_DATA", str(exc))
    if len(series) < 120:
        return blank_result(candidate, transform, kind, "INSUFFICIENT_DATA", "valid monthly sample < 120")
    frame = target_frame(series, peaks)
    endogenous_peak_count = sum(1 for peak in peaks if not peak["exogenousShock"] and frame.index.min() <= peak["date"] - pd.DateOffset(months=12) and peak["date"] <= frame.index.max())
    if endogenous_peak_count < 4:
        return blank_result(candidate, transform, kind, "INSUFFICIENT_DATA", "endogenous PEAK events < 4")
    predictions = fit_walk_forward(frame, peaks)
    if predictions.empty:
        return blank_result(candidate, transform, kind, "INSUFFICIENT_DATA", "walk-forward could not start")
    views = {
        "ALL_EVENTS": metrics(predictions, peaks, True),
        "ENDOGENOUS_ONLY": metrics(predictions, peaks, False)
    }
    primary = views["ENDOGENOUS_ONLY"]
    decision = "KEEP_PENDING" if kind == "DIAGNOSTIC" else decide_result(primary["auc"], primary["hit6m"], primary["eventsIncluded"], primary["falseSignalsPerDecade"], realtime_safe(candidate))
    if kind == "DIAGNOSTIC":
        decision = "KEEP_PENDING"
    return {
        "indicatorId": candidate["id"],
        "transform": transform,
        "kind": kind,
        "runStatus": "OK",
        "decision": decision,
        "error": None,
        "series": [{"date": date.strftime("%Y-%m-%d"), "value": round_float(value)} for date, value in series.items()],
        "views": views
    }


def run_backtest():
    candidates = load_candidates()
    points = load_turning_points()
    peaks = [point for point in points if point["type"] == "PEAK"]
    cache = {}
    results = []
    for candidate in candidates:
        results.append(run_candidate(candidate, candidate["primaryTransform"], "PRIMARY", peaks, cache))
        for transform in candidate["diagnosticTransforms"]:
            results.append(run_candidate(candidate, transform, "DIAGNOSTIC", peaks, cache))
    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "target": "PEAK",
        "method": "expanding_logistic_v1",
        "results": results
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return payload


def self_test():
    cases = [
        (0.81, 0.60, 4, 1.0, True, "KEEP_PENDING"),
        (0.81, 0.80, 4, 2.0, True, "KEEP_PENDING"),
        (0.81, 0.80, 3, 1.0, True, "KEEP_PENDING"),
        (0.81, 0.80, 4, 1.0, True, "VALIDATED_ENHANCEMENT"),
        (0.65, 0.80, 4, 1.0, True, "REJECT"),
        (0.81, 0.80, 4, 1.0, False, "KEEP_PENDING")
    ]
    for case in cases:
        assert decide_result(*case[:-1]) == case[-1], case
    sample = blank_result({"id": "x"}, "LEVEL", "PRIMARY", "SOURCE_UNAVAILABLE", "fail")
    assert sample["decision"] == "KEEP_PENDING"
    assert "ALL_EVENTS" in sample["views"] and "ENDOGENOUS_ONLY" in sample["views"]
    for status in ("SERIES_NOT_FOUND", "INSUFFICIENT_DATA", "INVALID_DATA"):
        result = blank_result({"id": status}, "LEVEL", "PRIMARY", status, "fixture")
        assert result["indicatorId"] == status
        assert result["decision"] == "KEEP_PENDING"
        assert result["views"]["ALL_EVENTS"]["eventsIncluded"] == 0
        assert result["views"]["ENDOGENOUS_ONLY"]["eventResults"] == []


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return 0
    run_backtest()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
