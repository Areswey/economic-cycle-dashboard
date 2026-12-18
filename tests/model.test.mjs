import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { createCycleDataAdapter, createProductionCycleDataAdapter, filterTimeline } from "../src/data/adapters.js";
import {
  CoreRole,
  EvidenceStatus,
  METRIC_HELP,
  PHASE_LABELS,
  ROLE_LABELS,
  SUPPORTED_SCHEMA_VERSION,
  TARGET_MODEL_VERSION
} from "../src/data/contracts.js";
import {
  buildRecessionAreas,
  cleanNumber,
  fitScoreDisplay,
  metricDisplay,
  parseUrlState,
  probabilityDisplay,
  toYearMonth,
  validateEnvelope,
  validateProbability,
  validateRange
} from "../src/data/validation.js";

test("CyclePhase 映射固定", () => {
  assert.equal(PHASE_LABELS.EARLY_RECOVERY, "早期复苏");
  assert.equal(PHASE_LABELS.LATE_EXPANSION, "晚周期扩张");
  assert.equal(PHASE_LABELS.TROUGH_FORMATION, "底部形成");
});

test("Evidence / Role 映射独立", () => {
  assert.equal(EvidenceStatus.EXPERIMENTAL, "EXPERIMENTAL");
  assert.equal(CoreRole.EXCLUDED_FROM_CORE, "EXCLUDED_FROM_CORE");
  assert.equal(ROLE_LABELS.EXCLUDED_FROM_CORE, "EXCLUDED");
});

test("PENDING 与 null 严格区分", () => {
  assert.equal(metricDisplay({ value: 0.42, evidence: EvidenceStatus.PENDING }), "Pending Validation");
  assert.equal(metricDisplay({ value: null, evidence: EvidenceStatus.VALIDATED }), "—");
  assert.equal(metricDisplay({ value: null, evidence: EvidenceStatus.EXPERIMENTAL }), "—");
  assert.equal(metricDisplay({ value: 0.4, evidence: EvidenceStatus.HISTORICAL_ONLY, realtime: true }), "Historical Fit Only · Not Real-Time Predictive");
});

test("概率显示遵循证据状态", () => {
  assert.equal(probabilityDisplay({ value: null, evidence: EvidenceStatus.PENDING }), "Pending Validation");
  assert.equal(probabilityDisplay({ value: null, evidence: EvidenceStatus.VALIDATED }), "—");
  assert.equal(probabilityDisplay({ value: 0.58, evidence: EvidenceStatus.VALIDATED }), "58%");
});

test("数值范围校验不自动夹取", () => {
  assert.equal(cleanNumber(Number.NaN), null);
  assert.equal(cleanNumber(Infinity), null);
  assert.equal(validateProbability(1.2), null);
  assert.equal(validateProbability(0.8), 0.8);
  assert.equal(validateRange(101, -100, 100), null);
});

test("Fit Score 必须同时有值、方法、版本", () => {
  assert.equal(fitScoreDisplay({ value: 80, method: "m", version: "v1" }), "80");
  assert.equal(fitScoreDisplay({ value: 80, method: "m", version: null }), "Fit Score —");
  assert.equal(fitScoreDisplay({ value: null, method: "m", version: "v1" }), "Fit Score —");
});

test("版本与 schema 校验", () => {
  assert.deepEqual(validateEnvelope({
    modelVersion: TARGET_MODEL_VERSION,
    schemaVersion: SUPPORTED_SCHEMA_VERSION,
    generatedAt: "2026-09-22T00:00:00Z",
    validationStatus: "PRODUCTION",
    data: { ok: true }
  }), { ok: true, data: { ok: true } });
  assert.equal(validateEnvelope({ modelVersion: "2.0", schemaVersion: SUPPORTED_SCHEMA_VERSION, generatedAt: "x", validationStatus: "PRODUCTION", data: {} }).error, "Model version mismatch");
  assert.equal(validateEnvelope({ modelVersion: TARGET_MODEL_VERSION, schemaVersion: "0.9", generatedAt: "x", validationStatus: "PRODUCTION", data: {} }).error, "Schema version mismatch");
});

test("URL 状态解析", () => {
  const state = parseUrlState("?range=MAX&turningPoint=peak-2007-12&indicator=cycle-state&view=overlay&eventStudy=peak");
  assert.equal(state.range, "MAX");
  assert.equal(state.turningPoint, "peak-2007-12");
  assert.equal(state.indicator, "cycle-state");
  assert.equal(state.view, "overlay");
  assert.equal(state.eventStudy, "peak");
});

test("Demo Adapter 使用固定 Mock 数据", async () => {
  const adapter = await createCycleDataAdapter("demo");
  const current = await adapter.getCurrentSnapshot();
  assert.equal(adapter.mode, "demo");
  assert.equal(current.modelVersion, TARGET_MODEL_VERSION);
  assert.equal(current.financialCycleEvidence, EvidenceStatus.PENDING);
  const indicators = await adapter.getIndicators();
  assert.ok(indicators.some((item) => item.id === "armstrong-86y" && item.evidence === EvidenceStatus.EXPERIMENTAL && item.coreRole === CoreRole.EXCLUDED_FROM_CORE));
});

test("Production Adapter 不降级到 Mock", async () => {
  const adapter = createProductionCycleDataAdapter(async () => ({ ok: false }));
  await assert.rejects(() => adapter.getCurrentSnapshot(), /Data unavailable/);
});

test("时间范围过滤", async () => {
  const adapter = await createCycleDataAdapter("demo");
  const max = await adapter.getTimeline("MAX");
  const fiveYears = filterTimeline(max, "5Y");
  assert.ok(max.length > fiveYears.length);
  assert.ok(fiveYears.length > 0);
});

test("主时间轴保留关键NBER顶底并生成连续衰退区间", async () => {
  const adapter = await createCycleDataAdapter("demo");
  const points = await adapter.getTurningPoints();
  for (const id of ["peak-2001-03", "peak-2007-12", "trough-2009-06", "peak-2020-02", "trough-2020-04"]) {
    assert.ok(points.some((point) => point.id === id), id);
  }
  assert.equal(toYearMonth("2007-12-01"), "2007-12");
  assert.equal(toYearMonth(new Date("2020-02-15T00:00:00Z")), "2020-02");
  assert.deepEqual(buildRecessionAreas([
    { date: "2007-10-01", recession: false },
    { date: "2007-12-01", recession: true },
    { date: "2008-03-01", recession: true },
    { date: "2008-06-01", recession: false }
  ]), [[{ xAxis: "2007-12-01" }, { xAxis: "2008-03-01" }]]);
});

test("指标说明双语来源完整且不串语言", async () => {
  for (const key of ["cycleState", "cycleMomentum", "peakProbability", "recessionProbability", "troughProbability", "financialCycle", "kitchin", "armstrong"]) {
    assert.ok(METRIC_HELP[key]?.zh);
    assert.ok(METRIC_HELP[key]?.en);
  }
  const adapter = await createCycleDataAdapter("demo");
  const indicators = await adapter.getIndicators();
  for (const indicator of indicators) {
    assert.ok(indicator.help?.zh?.description, indicator.id);
    assert.ok(indicator.help?.en?.description, indicator.id);
    if (indicator.evidence === EvidenceStatus.PENDING) {
      assert.equal(indicator.help.zh.validatedUse, null, indicator.id);
      assert.equal(indicator.help.en.validatedUse, null, indicator.id);
    }
  }
  for (const indicator of indicators.filter((item) => item.evidence === EvidenceStatus.VALIDATED && item.coreRole === CoreRole.CORE)) {
    assert.ok(indicator.help.zh.validatedUse, indicator.id);
    assert.ok(indicator.help.en.validatedUse, indicator.id);
  }
  const cycleState = indicators.find((item) => item.id === "cycle-state");
  assert.match(cycleState.help.zh.description, /实体经济/);
  assert.match(cycleState.help.en.description, /Synchronous real-economy/);
  assert.doesNotMatch(cycleState.help.en.description, /实体经济/);
});

test("统一回测脚本判定函数与结果结构固定", () => {
  const selfTest = spawnSync("python3", ["research/backtest_cycle_indicators.py", "--self-test"], { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  assert.equal(selfTest.status, 0, selfTest.stderr);
  const payload = JSON.parse(readFileSync(new URL("../research/results/backtest-results.json", import.meta.url), "utf8"));
  assert.equal(payload.method, "expanding_logistic_v1");
  assert.ok(payload.results.length >= 20);
  assert.ok(payload.results.some((row) => row.runStatus === "SOURCE_UNAVAILABLE"));
  assert.ok(payload.results.some((row) => row.runStatus === "OK"));
  assert.ok(payload.results.some((row) => row.runStatus === "INSUFFICIENT_DATA"));
  for (const row of payload.results) {
    assert.ok(row.views.ALL_EVENTS);
    assert.ok(row.views.ENDOGENOUS_ONLY);
    if (row.runStatus !== "OK") {
      assert.equal(row.decision, "KEEP_PENDING");
      assert.equal(row.views.ALL_EVENTS.eventsIncluded, 0);
      assert.deepEqual(row.views.ENDOGENOUS_ONLY.eventResults, []);
    }
    const all2020 = row.views.ALL_EVENTS.eventResults.some((event) => event.turningPointId === "peak-2020-02");
    const endogenous2020 = row.views.ENDOGENOUS_ONLY.eventResults.some((event) => event.turningPointId === "peak-2020-02");
    if (all2020) assert.equal(endogenous2020, false);
  }
  const primary = payload.results.filter((row) => row.kind === "PRIMARY");
  assert.ok(primary.every((row) => row.decision !== "VALIDATED_ENHANCEMENT"));
});
