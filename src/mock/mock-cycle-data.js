import { CoreRole, EvidenceStatus, Grade, TARGET_MODEL_VERSION, SUPPORTED_SCHEMA_VERSION } from "../data/contracts.js";

const generatedAt = "2026-09-22T00:00:00Z";

const turningPointsSeed = [
  ["peak-1960-04", "PEAK", "1960-04-01", ["policy-tightening"], false],
  ["trough-1961-02", "TROUGH", "1961-02-01", ["inventory-cycle"], false],
  ["peak-1969-12", "PEAK", "1969-12-01", ["monetary-overheat"], false],
  ["trough-1970-11", "TROUGH", "1970-11-01", ["policy-easing"], false],
  ["peak-1973-11", "PEAK", "1973-11-01", ["inflation-shock"], false],
  ["trough-1975-03", "TROUGH", "1975-03-01", ["deep-recession"], false],
  ["peak-1980-01", "PEAK", "1980-01-01", ["monetary-overheat"], false],
  ["trough-1980-07", "TROUGH", "1980-07-01", ["short-recession"], false],
  ["peak-1981-07", "PEAK", "1981-07-01", ["volcker-cycle"], false],
  ["trough-1982-11", "TROUGH", "1982-11-01", ["policy-easing"], false],
  ["peak-1990-07", "PEAK", "1990-07-01", ["oil-credit"], false],
  ["trough-1991-03", "TROUGH", "1991-03-01", ["recovery"], false],
  ["peak-2001-03", "PEAK", "2001-03-01", ["tech-bubble"], false],
  ["trough-2001-11", "TROUGH", "2001-11-01", ["short-recession"], false],
  ["peak-2007-12", "PEAK", "2007-12-01", ["financial-cycle"], false],
  ["trough-2009-06", "TROUGH", "2009-06-01", ["credit-crisis"], false],
  ["peak-2020-02", "PEAK", "2020-02-01", ["exogenous-shock"], true],
  ["trough-2020-04", "TROUGH", "2020-04-01", ["exogenous-shock"], true]
];

const HELP = {
  "cycle-state": {
    zh: { description: "实体经济同步组合，用于识别当前经济扩张或收缩。", interpretation: "数值越高表示扩张状态越强；越低表示收缩状态越强。", validatedUse: "经济状态。" },
    en: { description: "Synchronous real-economy composite used to identify current expansion or contraction.", interpretation: "Higher values indicate stronger expansion; lower values indicate stronger contraction.", validatedUse: "Economic state." }
  },
  "monetary-overheat": {
    zh: { description: "通胀、短端利率与就业边际恶化组合。", interpretation: "数值走高表示现有模型识别到的货币过热与顶部风险更强。", validatedUse: "顶部风险。" },
    en: { description: "Composite of inflation, short-term rates, and marginal labor deterioration.", interpretation: "A higher value means the existing model is detecting stronger monetary-overheat and peak risk.", validatedUse: "Peak risk." }
  },
  "trough-inflection": {
    zh: { description: "弱状态、动能止跌和加速度转正组合。", interpretation: "数值改善表示现有模型识别到底部形成条件增强。", validatedUse: "底部风险。" },
    en: { description: "Composite of weak state, stabilizing momentum, and positive acceleration.", interpretation: "Improvement means the existing model is detecting stronger trough-formation conditions.", validatedUse: "Trough risk." }
  },
  "trough-stage-age": {
    zh: { description: "底部阶段年龄增强项，仍属研究层。", interpretation: "仅用于研究底部阶段持续时间与现有底部信号的关系。", validatedUse: null },
    en: { description: "Stage-age enhancement for trough research; it remains experimental.", interpretation: "Used only to study the relationship between trough-stage duration and existing trough signals.", validatedUse: null }
  },
  "kitchin-35y": {
    zh: { description: "固定短周期相位研究项，不等同A级核心。", interpretation: "仅表示实验性周期相位对齐，不作为独立正式顶底结论。", validatedUse: null },
    en: { description: "Fixed short-cycle phase research item; it is not equivalent to a Grade-A core signal.", interpretation: "Represents experimental cycle-phase alignment only and is not an independent validated turning-point conclusion.", validatedUse: null }
  },
  "armstrong-86y": {
    zh: { description: "8.6年主周期实验观察项，明确排除核心模型。", interpretation: "仅作为实验观察，不进入核心模型。", validatedUse: null },
    en: { description: "Experimental 8.6-year major-cycle observation explicitly excluded from the core model.", interpretation: "Used only as an experimental observation and excluded from the core model.", validatedUse: null }
  },
  "hp-filter": {
    zh: { description: "双边滤波只用于事后历史解释。", interpretation: "只能用于历史拟合观察，不得用于实时判断。", validatedUse: null },
    en: { description: "Two-sided filter used only for ex-post historical interpretation.", interpretation: "It may be used for historical-fit observation only and must not be used for real-time judgment.", validatedUse: null }
  },
  "baxter-king": {
    zh: { description: "历史滤波研究项，不用于实时预测。", interpretation: "只能用于历史周期观察，不得用于实时顶底判断。", validatedUse: null },
    en: { description: "Historical filtering research item not used for real-time prediction.", interpretation: "It may be used only for historical-cycle observation and not for real-time turning-point judgment.", validatedUse: null }
  },
  "yield-curve": {
    zh: { description: "美国10年期与3个月期限利差。", interpretation: "利差收窄或倒挂表示期限结构趋弱；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "U.S. 10-year minus 3-month term spread.", interpretation: "A narrowing or inverted spread indicates a weaker term structure; unified validation in this model is not yet complete.", validatedUse: null }
  },
  sloos: {
    zh: { description: "美联储银行高级信贷员调查中的贷款标准。", interpretation: "数值上升表示更多银行收紧贷款标准；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "Bank lending standards from the Federal Reserve Senior Loan Officer Opinion Survey.", interpretation: "A higher value means a larger net share of banks are tightening lending standards; unified validation in this model is not yet complete.", validatedUse: null }
  },
  "corporate-credit-spread": {
    zh: { description: "企业债收益率相对低风险利率的信用风险溢价。", interpretation: "利差扩大表示融资压力和风险溢价上升；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "Corporate-bond credit risk premium relative to lower-risk interest rates.", interpretation: "A wider spread indicates greater financing pressure and risk premium; unified validation in this model is not yet complete.", validatedUse: null }
  },
  housing: {
    zh: { description: "住房建设和许可等利率敏感型经济活动。", interpretation: "持续转弱表示住房活动和融资环境恶化；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "Interest-rate-sensitive housing activity such as construction and permits.", interpretation: "Persistent weakening indicates deterioration in housing activity and financing conditions; unified validation in this model is not yet complete.", validatedUse: null }
  },
  "credit-to-gdp-gap": {
    zh: { description: "私人非金融部门信用/GDP相对长期趋势的偏离。", interpretation: "正缺口扩大表示信用扩张相对长期趋势更强；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "Deviation of private non-financial-sector credit-to-GDP from its long-run trend.", interpretation: "A widening positive gap indicates stronger credit expansion relative to trend; unified validation in this model is not yet complete.", validatedUse: null }
  },
  dsr: {
    zh: { description: "私人非金融部门用于偿还利息和本金的收入比例。", interpretation: "相对自身历史水平上升表示偿债负担增加；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "Share of private non-financial-sector income used for interest and principal payments.", interpretation: "A rise relative to its own history indicates a higher debt-service burden; unified validation in this model is not yet complete.", validatedUse: null }
  },
  nfci: {
    zh: { description: "Chicago Fed综合金融条件指数。", interpretation: "指数上升表示金融条件相对收紧；本模型尚未完成统一验证。", validatedUse: null },
    en: { description: "Chicago Fed National Financial Conditions Index.", interpretation: "A higher index indicates relatively tighter financial conditions; unified validation in this model is not yet complete.", validatedUse: null }
  }
};

const indicators = [
  indicator("cycle-state", "Cycle State Composite", "Cycle State", "ECONOMIC", "STATE", EvidenceStatus.VALIDATED, CoreRole.CORE, Grade.A, 0.972, null, 0, 0.96, 0.96, 0.8, "实体经济同步组合，用于识别当前经济扩张或收缩。", HELP["cycle-state"]),
  indicator("monetary-overheat", "Monetary Overheat", "Monetary", "MONETARY", "PEAK", EvidenceStatus.VALIDATED, CoreRole.CORE, Grade.A, 0.81, null, 7, 0.61, 0.76, 1.2, "通胀、短端利率与就业边际恶化组合。", HELP["monetary-overheat"]),
  indicator("trough-inflection", "Trough Inflection", "Trough", "ECONOMIC", "TROUGH", EvidenceStatus.VALIDATED, CoreRole.CORE, Grade.A, 0.914, null, 4, 0.67, 0.82, 0.9, "弱状态、动能止跌和加速度转正组合。", HELP["trough-inflection"]),
  indicator("trough-stage-age", "Trough + Stage Age", "Stage Age", "TEMPORAL", "TROUGH", EvidenceStatus.EXPERIMENTAL, CoreRole.ENHANCEMENT, Grade.B, 0.93, null, 5, 0.64, 0.78, 1.3, "底部阶段年龄增强项，仍属研究层。", HELP["trough-stage-age"]),
  indicator("kitchin-35y", "Kitchin 3.5Y", "Kitchin", "TEMPORAL", "PEAK", EvidenceStatus.EXPERIMENTAL, CoreRole.ENHANCEMENT, Grade.B, 0.64, null, 6, 0.44, 0.58, 2.4, "固定短周期相位研究项，不等同A级核心。", HELP["kitchin-35y"]),
  indicator("armstrong-86y", "Armstrong 8.6Y", "Armstrong", "TEMPORAL", "PEAK", EvidenceStatus.EXPERIMENTAL, CoreRole.EXCLUDED_FROM_CORE, Grade.D, 0.41, null, null, 0.125, 0.167, 3.1, "8.6年主周期实验观察项，明确排除核心模型。", HELP["armstrong-86y"]),
  indicator("hp-filter", "HP Filter", "HP", "FILTER", "HISTORICAL", EvidenceStatus.HISTORICAL_ONLY, CoreRole.OBSERVATION, null, null, null, null, null, null, null, "双边滤波只用于事后历史解释。", HELP["hp-filter"]),
  indicator("baxter-king", "Baxter-King", "BK", "FILTER", "HISTORICAL", EvidenceStatus.HISTORICAL_ONLY, CoreRole.OBSERVATION, null, null, null, null, null, null, null, "历史滤波研究项，不用于实时预测。", HELP["baxter-king"]),
  ...["Yield Curve", "SLOOS", "Corporate Credit Spread", "Housing", "Credit-to-GDP Gap", "DSR", "NFCI"].map((name) =>
    indicator(slug(name), name, name, pendingCategory(name), "FINANCIAL", EvidenceStatus.PENDING, CoreRole.OBSERVATION, null, null, null, null, null, null, null, "外部研究支持，本模型统一自主回测尚未完成。", HELP[slug(name)])
  )
];

const timeline = buildTimeline();
const turningPoints = turningPointsSeed.map(([id, type, date, cycleType, exogenousShock]) => {
  const isPeak = type === "PEAK";
  return {
    id,
    type,
    officialDate: date,
    cycleType,
    exogenousShock,
    modelSignalStart: exogenousShock ? null : shiftMonth(date, isPeak ? -8 : -5),
    modelSignalEnd: exogenousShock ? null : shiftMonth(date, isPeak ? -2 : 2),
    modelEstimatedDate: exogenousShock ? null : shiftMonth(date, isPeak ? -3 : -1),
    timingErrorMonths: exogenousShock ? null : isPeak ? -3 : -1,
    probabilityAtSignal: exogenousShock ? null : isPeak ? 0.74 : 0.69,
    cycleStateAtPoint: nearestTimeline(date)?.cycleState ?? null,
    financialRiskAtPoint: null,
    contributions: contributionSet(type)
  };
});

const historicalFit = turningPoints.flatMap((point, index) => {
  const validatedIds = point.type === "PEAK" ? ["cycle-state", "monetary-overheat"] : ["cycle-state", "trough-inflection"];
  const experimentalIds = point.type === "PEAK" ? ["kitchin-35y", "armstrong-86y"] : ["trough-stage-age", "kitchin-35y"];
  const pendingIds = ["yield-curve", "sloos", "corporate-credit-spread", "housing", "credit-to-gdp-gap", "dsr", "nfci"];
  return [
    ...validatedIds.map((id, offset) => fitCell(id, point.id, EvidenceStatus.VALIDATED, CoreRole.CORE, 74 + ((index + offset) % 18), shiftMonth(point.officialDate, point.type === "PEAK" ? -7 + offset : -4 + offset), point.type === "PEAK" ? -7 + offset : -4 + offset, Grade.A)),
    ...experimentalIds.map((id, offset) => fitCell(id, point.id, EvidenceStatus.EXPERIMENTAL, id === "armstrong-86y" ? CoreRole.EXCLUDED_FROM_CORE : CoreRole.ENHANCEMENT, 42 + ((index + offset) % 20), shiftMonth(point.officialDate, -6 + offset), -6 + offset, id === "armstrong-86y" ? Grade.D : Grade.B)),
    ...pendingIds.map((id) => fitCell(id, point.id, EvidenceStatus.PENDING, CoreRole.OBSERVATION, null, null, null, null))
  ];
});

export const demoCycleData = {
  mode: "demo",
  modelVersion: TARGET_MODEL_VERSION,
  schemaVersion: SUPPORTED_SCHEMA_VERSION,
  generatedAt,
  current: {
    date: "2026-09-22",
    modelVersion: TARGET_MODEL_VERSION,
    dataUpdatedAt: "2026-09-22",
    phase: "LATE_EXPANSION",
    cycleState: 41,
    cycleStateEvidence: EvidenceStatus.VALIDATED,
    cycleMomentum: -18,
    cycleMomentumEvidence: EvidenceStatus.VALIDATED,
    confidence: null,
    peakProbability6m: probabilityMetric(0.58, 0.06, EvidenceStatus.VALIDATED, "peakProbability"),
    recessionProbability12m: probabilityMetric(0.36, 0.04, EvidenceStatus.VALIDATED, "recessionProbability"),
    troughProbability6m: probabilityMetric(null, null, EvidenceStatus.PENDING, "troughProbability"),
    financialCycleRisk: null,
    financialCycleEvidence: EvidenceStatus.PENDING,
    kitchinAlignment: 62,
    kitchinEvidence: EvidenceStatus.EXPERIMENTAL,
    armstrongAlignment: 28,
    armstrongEvidence: EvidenceStatus.EXPERIMENTAL
  },
  timeline,
  turningPoints,
  indicators,
  historicalFit,
  eventStudies: buildEventStudies(),
  currentDrivers: {
    increasing: [
      { indicatorId: "monetary-overheat", indicator: "Inflation / Short Rate", contribution: 11, direction: "Rising restriction", evidence: EvidenceStatus.VALIDATED },
      { indicatorId: "cycle-state", indicator: "Momentum Deterioration", contribution: 7, direction: "Slowing", evidence: EvidenceStatus.VALIDATED }
    ],
    reducing: [
      { indicatorId: "trough-inflection", indicator: "Trough Inflection", contribution: -3, direction: "Not active", evidence: EvidenceStatus.VALIDATED }
    ]
  },
  historicalCycles: [
    cycleCard("1960–1961", "1960-04", "1961-02", "Inventory / policy tightening", "Cycle State, Monetary Overheat", "Vintage production data not connected"),
    cycleCard("1973–1975", "1973-11", "1975-03", "Inflation shock", "Monetary Overheat, Cycle State", "Oil shock structure requires separate annotation"),
    cycleCard("1981–1982", "1981-07", "1982-11", "Volcker cycle", "Monetary Overheat, Trough Inflection", "Policy regime extreme"),
    cycleCard("2001", "2001-03", "2001-11", "Tech bubble", "Cycle State", "Financial-cycle coverage incomplete"),
    cycleCard("2007–2009", "2007-12", "2009-06", "Credit crisis", "Cycle State, Trough Inflection", "Financial-cycle coverage incomplete"),
    cycleCard("2020", "2020-02", "2020-04", "EXOGENOUS SHOCK", "Shock-state break", "传统经济周期模型不能提前预测疫情本身；模型只能识别冲击发生后的经济状态断裂。")
  ],
  moduleStatus: {
    "Economic State": { evidence: EvidenceStatus.VALIDATED, role: CoreRole.CORE },
    "Peak Engine": { evidence: EvidenceStatus.VALIDATED, role: CoreRole.CORE },
    "Trough Engine": { evidence: EvidenceStatus.VALIDATED, role: CoreRole.CORE },
    "Financial Cycle": { evidence: EvidenceStatus.PENDING, role: CoreRole.OBSERVATION },
    "Temporal Cycle": { evidence: EvidenceStatus.EXPERIMENTAL, role: CoreRole.ENHANCEMENT },
    "Historical Filters": { evidence: EvidenceStatus.HISTORICAL_ONLY, role: CoreRole.OBSERVATION }
  }
};

function indicator(id, name, shortName, category, target, evidence, coreRole, grade, auc, brier, avgLeadMonths, hitRate3m, hitRate6m, falseSignalsPerDecade, description, help = null, series = null, prAuc = null, hitRate12m = null) {
  return { id, name, shortName, category, target, evidence, coreRole, grade, auc, brier, avgLeadMonths, hitRate3m, hitRate6m, falseSignalsPerDecade, description, help, series, prAuc, hitRate12m };
}

function probabilityMetric(value, change, evidence, key) {
  return {
    value,
    change,
    evidence,
    history: timeline.slice(-12).map((point) => ({ date: point.date, value: point[key] }))
  };
}

function contributionSet(type) {
  const primary = type === "PEAK" ? "monetary-overheat" : "trough-inflection";
  return [
    contribution("cycle-state", "Cycle State Composite", EvidenceStatus.VALIDATED, CoreRole.CORE, 82, -4, Grade.A),
    contribution(primary, type === "PEAK" ? "Monetary Overheat" : "Trough Inflection", EvidenceStatus.VALIDATED, CoreRole.CORE, 78, type === "PEAK" ? -7 : -4, Grade.A),
    contribution("kitchin-35y", "Kitchin 3.5Y", EvidenceStatus.EXPERIMENTAL, CoreRole.ENHANCEMENT, 52, -6, Grade.B),
    contribution("armstrong-86y", "Armstrong 8.6Y", EvidenceStatus.EXPERIMENTAL, CoreRole.EXCLUDED_FROM_CORE, 34, -12, Grade.D),
    ...["yield-curve", "sloos", "corporate-credit-spread", "housing", "credit-to-gdp-gap", "dsr", "nfci"].map((id) => contribution(id, titleFromSlug(id), EvidenceStatus.PENDING, CoreRole.OBSERVATION, null, null, null))
  ];
}

function contribution(indicatorId, indicatorName, evidence, coreRole, value, leadLagMonths, grade) {
  return {
    indicatorId,
    indicatorName,
    evidence,
    coreRole,
    fit: {
      value,
      method: value === null ? null : "normalized_oos_signal_strength",
      version: value === null ? null : "demo-v1"
    },
    signalDate: leadLagMonths === null ? null : "demo-signal",
    leadLagMonths,
    grade
  };
}

function fitCell(indicatorId, turningPointId, evidence, coreRole, value, signalDate, leadLagMonths, grade) {
  return {
    indicatorId,
    turningPointId,
    evidence,
    coreRole,
    fit: { value, method: value === null ? null : "normalized_oos_signal_strength", version: value === null ? null : "demo-v1" },
    signalDate,
    leadLagMonths,
    grade
  };
}

function buildTimeline() {
  const rows = [];
  const start = new Date("1959-01-01");
  const end = new Date("2026-09-01");
  let i = 0;
  for (const date = new Date(start); date <= end; date.setMonth(date.getMonth() + 3)) {
    const iso = date.toISOString().slice(0, 10);
    const recession = isRecession(iso);
    const cycleWave = Math.sin(i / 7) * 36 + Math.cos(i / 17) * 20;
    const cycleState = clamp(Math.round(cycleWave + (recession ? -58 : 26)), -100, 100);
    const cycleMomentum = clamp(Math.round(Math.cos(i / 6) * 28 - (recession ? 12 : 0)), -100, 100);
    const peakProbability = clamp01((cycleState > 25 ? 0.25 : 0.08) + Math.max(0, -cycleMomentum) / 110 + (nearPeak(iso) ? 0.45 : 0));
    const recessionProbability = clamp01(peakProbability * 0.62 + (recession ? 0.28 : 0.04));
    const troughProbability = recession ? clamp01(0.2 + Math.max(0, cycleMomentum) / 90 + (nearTrough(iso) ? 0.42 : 0)) : null;
    rows.push({
      date: iso,
      cycleState,
      cycleMomentum,
      peakProbability: round2(peakProbability),
      recessionProbability: round2(recessionProbability),
      troughProbability: troughProbability === null ? null : round2(troughProbability),
      financialCycleRisk: null,
      kitchinPhase: Math.round((Math.sin(i / 4.6) + 1) * 50),
      armstrongPhase: Math.round((Math.sin(i / 11.4) + 1) * 50),
      recession
    });
    i += 1;
  }
  return rows;
}

function buildEventStudies() {
  const peakMonths = range(-24, 12);
  const troughMonths = range(-12, 12);
  return {
    "cycle-state:PEAK": eventStudy("cycle-state", "PEAK", peakMonths, -0.25),
    "cycle-state:TROUGH": eventStudy("cycle-state", "TROUGH", troughMonths, 0.25),
    "monetary-overheat:PEAK": eventStudy("monetary-overheat", "PEAK", peakMonths, 0.35),
    "trough-inflection:TROUGH": eventStudy("trough-inflection", "TROUGH", troughMonths, 0.45),
    "kitchin-35y:PEAK": eventStudy("kitchin-35y", "PEAK", peakMonths, 0.1),
    "armstrong-86y:PEAK": eventStudy("armstrong-86y", "PEAK", peakMonths, -0.05)
  };
}

function eventStudy(indicatorId, target, xMonths, slope) {
  const points = turningPointsSeed.filter(([, type]) => type === target).slice(-8);
  const events = points.map(([turningPointId], eventIndex) => ({
    turningPointId,
    values: xMonths.map((month, i) => round2(50 + month * slope + Math.sin((i + eventIndex) / 3) * 8 + eventIndex))
  }));
  const median = xMonths.map((_, index) => round2(events.reduce((sum, event) => sum + event.values[index], 0) / events.length));
  return {
    indicatorId,
    target,
    xMonths,
    events,
    median,
    q25: median.map((value) => round2(value - 7)),
    q75: median.map((value) => round2(value + 7)),
    stats: {
      cyclesIncluded: events.length,
      medianLeadMonths: target === "PEAK" ? 7 : 4,
      hitRate3m: target === "PEAK" ? 0.61 : 0.67,
      hitRate6m: target === "PEAK" ? 0.76 : 0.82,
      auc: target === "PEAK" ? 0.81 : 0.914,
      falseSignalsPerDecade: target === "PEAK" ? 1.2 : 0.9
    }
  };
}

function cycleCard(period, peak, trough, cycleType, bestSignals, weakness) {
  return { period, peak, trough, cycleType, bestSignals, weakness };
}

function isRecession(date) {
  const d = new Date(date);
  const troughs = turningPointsSeed.filter(([, type]) => type === "TROUGH");
  return turningPointsSeed.some(([, type, peakDate], index) => {
    if (type !== "PEAK") return false;
    const nextTrough = troughs.find(([, , troughDate]) => new Date(troughDate) > new Date(peakDate));
    return nextTrough && d >= new Date(peakDate) && d <= new Date(nextTrough[2]);
  });
}

function nearPeak(date) {
  return turningPointsSeed.some(([, type, pointDate]) => type === "PEAK" && Math.abs(monthDiff(date, pointDate)) <= 9);
}

function nearTrough(date) {
  return turningPointsSeed.some(([, type, pointDate]) => type === "TROUGH" && Math.abs(monthDiff(date, pointDate)) <= 6);
}

function nearestTimeline(date) {
  return timeline?.reduce((best, point) => Math.abs(monthDiff(point.date, date)) < Math.abs(monthDiff(best.date, date)) ? point : best, timeline[0]);
}

function shiftMonth(date, months) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

function monthDiff(a, b) {
  const start = new Date(a);
  const end = new Date(b);
  return (start.getFullYear() - end.getFullYear()) * 12 + (start.getMonth() - end.getMonth());
}

function range(start, end) {
  const values = [];
  for (let value = start; value <= end; value += 1) values.push(value);
  return values;
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function titleFromSlug(value) {
  return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function pendingCategory(name) {
  if (name.includes("Housing")) return "HOUSING";
  if (name.includes("Credit") || name.includes("DSR") || name.includes("SLOOS")) return "CREDIT";
  return "FINANCIAL";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function round2(value) {
  return Math.round(value * 100) / 100;
}
