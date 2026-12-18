import {
  EVIDENCE_LABELS,
  EvidenceStatus,
  SUPPORTED_SCHEMA_VERSION,
  TARGET_MODEL_VERSION
} from "./contracts.js";

export function cleanNumber(value, min = -Infinity, max = Infinity) {
  if (value === undefined || value === null) return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  if (number < min || number > max) return null;
  return number;
}

export function validateProbability(value) {
  return cleanNumber(value, 0, 1);
}

export function validateRange(value, min, max) {
  return cleanNumber(value, min, max);
}

export function validateFitScore(fit) {
  if (!fit) return { value: null, method: null, version: null };
  return {
    value: validateRange(fit.value, 0, 100),
    method: fit.method ?? null,
    version: fit.version ?? null
  };
}

export function fitScoreDisplay(fit) {
  if (!fit || fit.value === null || !fit.method || !fit.version) return "Fit Score —";
  return String(Math.round(fit.value));
}

export function metricDisplay({ value, evidence, formatter = String, realtime = false }) {
  if (evidence === EvidenceStatus.PENDING) return "Pending Validation";
  if (evidence === EvidenceStatus.HISTORICAL_ONLY) {
    return realtime ? "Historical Fit Only · Not Real-Time Predictive" : "Historical Fit Only";
  }
  if (value === null || value === undefined) return "—";
  return formatter(value);
}

export function probabilityDisplay(metric) {
  return metricDisplay({
    value: metric?.value ?? null,
    evidence: metric?.evidence ?? EvidenceStatus.PENDING,
    formatter: percent,
    realtime: true
  });
}

export function percent(value) {
  if (value === null || value === undefined) return "—";
  return `${Math.round(value * 100)}%`;
}

export function signed(value, suffix = "") {
  if (value === null || value === undefined) return "—";
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value}${suffix}`;
}

export function toYearMonth(value) {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 7);
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value).slice(0, 7);
  return parsed.toISOString().slice(0, 7);
}

export function buildRecessionAreas(timeline) {
  const areas = [];
  let start = null;
  timeline.forEach((point, index) => {
    if (point.recession && !start) start = point.date;
    const endsHere = start && (!point.recession || index === timeline.length - 1);
    if (endsHere) {
      const end = point.recession ? point.date : timeline[index - 1].date;
      areas.push([{ xAxis: start }, { xAxis: end }]);
      start = null;
    }
  });
  return areas;
}

export function badgeLabel(evidence) {
  return EVIDENCE_LABELS[evidence] ?? "—";
}

export function validateEnvelope(envelope) {
  if (!envelope || typeof envelope !== "object") return { ok: false, error: "Data unavailable" };
  if (envelope.modelVersion !== TARGET_MODEL_VERSION) {
    return { ok: false, error: "Model version mismatch" };
  }
  if (envelope.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    return { ok: false, error: "Schema version mismatch" };
  }
  if (envelope.validationStatus !== "PRODUCTION") {
    return { ok: false, error: "Data unavailable" };
  }
  if (!envelope.generatedAt || !("data" in envelope)) {
    return { ok: false, error: "Data unavailable" };
  }
  return { ok: true, data: envelope.data };
}

export function parseUrlState(search = window.location.search) {
  const params = new URLSearchParams(search);
  return {
    range: params.get("range") || "20Y",
    turningPoint: params.get("turningPoint"),
    indicator: params.get("indicator"),
    view: params.get("view") || "timeline",
    eventStudy: params.get("eventStudy") || "peak"
  };
}

export function writeUrlState(state) {
  const params = new URLSearchParams();
  if (state.range) params.set("range", state.range);
  if (state.turningPoint) params.set("turningPoint", state.turningPoint);
  if (state.indicator) params.set("indicator", state.indicator);
  if (state.view) params.set("view", state.view);
  if (state.eventStudy) params.set("eventStudy", state.eventStudy);
  const next = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", next);
}
