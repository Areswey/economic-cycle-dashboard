import { createCycleDataAdapter } from "./data/adapters.js";
import { CoreRole, EvidenceStatus, METRIC_HELP, PHASE_LABELS, ROLE_LABELS, SERIES_COLORS } from "./data/contracts.js";
import { buildRecessionAreas, fitScoreDisplay, metricDisplay, parseUrlState, percent, probabilityDisplay, signed, toYearMonth, writeUrlState } from "./data/validation.js";

const app = document.querySelector("#app");
const state = {
  lang: localStorage.getItem("cycle-lang") || "zh",
  range: "20Y",
  turningPoint: null,
  indicator: "cycle-state",
  view: "timeline",
  eventStudy: "PEAK",
  layers: {
    cycleState: true,
    peakProbability: true,
    troughProbability: true,
    financialCycle: true,
    nber: true,
    kitchin: true,
    armstrong: false
  },
  lockedDate: null
};

const UI = {
  zh: {
    appEyebrow: "经济周期",
    appTitle: "经济周期",
    demo: "演示数据",
    demoNote: "不可作为生产解释",
    model: "模型",
    dataUpdated: "数据更新",
    incomplete: "实时覆盖不完整",
    currentCycle: "当前周期",
    cycleState: "经济状态",
    momentum: "动能",
    confidence: "置信度",
    peakProbability: "顶部概率",
    peakSubtitle: "未来6个月顶部概率",
    recessionProbability: "衰退概率",
    recessionSubtitle: "未来12个月衰退概率",
    troughProbability: "底部概率",
    troughSubtitle: "未来6个月底部概率",
    fromData: "来自数据层，不由前端推导",
    financialCycle: "金融周期",
    creditHousingLeverage: "信用 / 房地产 / 杠杆",
    experimental: "实验层",
    temporalCycle: "时间周期",
    timelineTitle: "核心经济周期时间轴",
    reset: "重置",
    noValidatedData: "无已验证数据",
    nberRecessions: "NBER衰退区间",
    kitchinExperimental: "基钦实验周期",
    armstrongExperimental: "阿姆斯特朗实验周期",
    historicalTurningPoint: "历史顶底",
    nberPeak: "NBER顶部",
    nberTrough: "NBER底部",
    officialDate: "官方日期",
    modelSignalWindow: "模型信号窗口",
    modelEstimatedDate: "模型估计日期",
    timingError: "时间误差",
    peakTroughProbability: "顶部 / 底部概率",
    validatedSignals: "已验证信号",
    experimentalAlignment: "实验对齐",
    pendingResearch: "待验证研究",
    focus: "指标聚焦",
    backOverview: "← 返回周期总览",
    target: "目标",
    evidence: "证据",
    modelVersion: "模型版本",
    grade: "等级",
    avgLead: "平均领先",
    falseSignals: "每十年误报",
    timeline: "时间轴",
    fitOverlay: "拟合叠加",
    currentDrivers: "当前风险驱动",
    increasingRisk: "周期风险上升",
    reducingRisk: "周期风险下降",
    historicalFit: "历史顶底拟合",
    indicator: "指标",
    eventStudy: "跨周期事件研究",
    peaks: "顶部",
    troughs: "底部",
    backtest: "回测成绩",
    role: "角色",
    sample: "样本",
    brier: "Brier",
    hit3m: "命中 ±3月",
    hit6m: "命中 ±6月",
    modelMethodology: "模型说明",
    schemaVersion: "Schema版本",
    dataMode: "数据模式",
    dataUnavailable: "数据不可用",
    retry: "重试",
    selectedLang: "语言",
    chinese: "中文",
    english: "English",
    period: "周期",
    peak: "顶部",
    trough: "底部",
    cycleType: "周期类型",
    bestSignals: "最佳已验证信号",
    modelWeakness: "模型弱点",
    cyclesIncluded: "纳入周期数",
    medianLead: "中位领先",
    pending: "待验证",
    prior: "较上期",
    signalDate: "信号日期",
    leadLag: "领先/滞后",
    exogenousShockText: "外生冲击<br />传统经济周期模型不能提前预测疫情本身；模型只能识别冲击发生后的经济状态断裂。"
  },
  en: {
    appEyebrow: "Economic Cycle",
    appTitle: "Economic Cycle",
    demo: "DEMO DATA",
    demoNote: "Not for production interpretation",
    model: "Model",
    dataUpdated: "Data updated",
    incomplete: "Real-time coverage incomplete",
    currentCycle: "Current Cycle",
    cycleState: "Cycle State",
    momentum: "Momentum",
    confidence: "Confidence",
    peakProbability: "Peak Probability",
    peakSubtitle: "Future 6-month peak probability",
    recessionProbability: "Recession Probability",
    recessionSubtitle: "Future 12-month recession probability",
    troughProbability: "Trough Probability",
    troughSubtitle: "Future 6-month trough probability",
    fromData: "Provided by data layer, not inferred by UI",
    financialCycle: "Financial Cycle",
    creditHousingLeverage: "Credit / Housing / Leverage",
    experimental: "EXPERIMENTAL",
    temporalCycle: "Temporal Cycle",
    timelineTitle: "Core Economic Cycle Timeline",
    reset: "Reset",
    noValidatedData: "No validated data",
    nberRecessions: "NBER Recessions",
    kitchinExperimental: "Kitchin Experimental",
    armstrongExperimental: "Armstrong Experimental",
    historicalTurningPoint: "Historical Turning Point",
    nberPeak: "NBER Peak",
    nberTrough: "NBER Trough",
    officialDate: "Official Date",
    modelSignalWindow: "Model Signal Window",
    modelEstimatedDate: "Model Estimated Date",
    timingError: "Timing Error",
    peakTroughProbability: "Peak / Trough Probability",
    validatedSignals: "Validated Signals",
    experimentalAlignment: "Experimental Alignment",
    pendingResearch: "Pending Research",
    focus: "Focus",
    backOverview: "← Back to Cycle Overview",
    target: "Target",
    evidence: "Evidence",
    modelVersion: "Model Version",
    grade: "Grade",
    avgLead: "Avg Lead",
    falseSignals: "False Signals / Decade",
    timeline: "Timeline",
    fitOverlay: "Fit Overlay",
    currentDrivers: "Current Drivers",
    increasingRisk: "Increasing Cycle Risk",
    reducingRisk: "Reducing Cycle Risk",
    historicalFit: "Historical Turning Point Fit",
    indicator: "Indicator",
    eventStudy: "Cycle Event Study",
    peaks: "PEAKS",
    troughs: "TROUGHS",
    backtest: "Backtest Scoreboard",
    role: "Role",
    sample: "Sample",
    brier: "Brier",
    hit3m: "Hit ±3M",
    hit6m: "Hit ±6M",
    modelMethodology: "Model Methodology",
    schemaVersion: "Schema Version",
    dataMode: "Data Mode",
    dataUnavailable: "Data unavailable",
    retry: "Retry",
    selectedLang: "Language",
    chinese: "Chinese",
    english: "English",
    period: "Period",
    peak: "Peak",
    trough: "Trough",
    cycleType: "Cycle Type",
    bestSignals: "Best Validated Signals",
    modelWeakness: "Model Weakness",
    cyclesIncluded: "Cycles included",
    medianLead: "Median Lead",
    pending: "Pending",
    prior: "vs prior",
    signalDate: "Signal Date",
    leadLag: "Lead/Lag",
    exogenousShockText: "EXOGENOUS SHOCK<br />Traditional economic-cycle models cannot predict the pandemic itself in advance; the model can only identify the state break after the shock occurs."
  }
};

const LABELS = {
  zh: {
    "Pending Validation": "待验证",
    "Historical Fit Only": "仅历史拟合",
    "Not Real-Time Predictive": "不能用于实时预测",
    "Data unavailable": "数据不可用",
    "Model version mismatch": "模型版本不匹配",
    "Schema version mismatch": "Schema版本不匹配",
    "Fit Score —": "拟合分数 —",
    VALIDATED: "已验证",
    EXPERIMENTAL: "实验",
    PENDING: "待验证",
    HISTORICAL_ONLY: "仅历史拟合",
    "HISTORICAL ONLY": "仅历史拟合",
    CORE: "核心",
    ENHANCEMENT: "增强",
    OBSERVATION: "观察",
    EXCLUDED: "排除核心",
    STATE: "状态",
    PEAK: "顶部",
    TROUGH: "底部",
    FINANCIAL: "金融",
    HISTORICAL: "历史",
    "Cycle State Composite": "经济状态综合",
    "Cycle State": "经济状态",
    "Monetary Overheat": "货币过热",
    Monetary: "货币",
    "Trough Inflection": "底部拐点",
    Trough: "底部",
    "Trough + Stage Age": "底部 + 阶段时长",
    "Stage Age": "阶段时长",
    "Kitchin 3.5Y": "基钦3.5年",
    Kitchin: "基钦",
    "Armstrong 8.6Y": "阿姆斯特朗8.6年",
    Armstrong: "阿姆斯特朗",
    "HP Filter": "HP滤波",
    HP: "HP滤波",
    "Baxter-King": "Baxter-King滤波",
    BK: "BK滤波",
    "Yield Curve": "收益率曲线",
    SLOOS: "SLOOS信贷调查",
    Sloos: "SLOOS信贷调查",
    "Corporate Credit Spread": "企业信用利差",
    Housing: "房地产",
    "Credit-to-GDP Gap": "信用/GDP缺口",
    "Credit To Gdp Gap": "信用/GDP缺口",
    DSR: "偿债率",
    Dsr: "偿债率",
    NFCI: "全国金融状况指数",
    Nfci: "全国金融状况指数",
    "Inflation / Short Rate": "通胀 / 短端利率",
    "Momentum Deterioration": "动能恶化",
    "Rising restriction": "限制增强",
    Slowing: "放缓",
    "Not active": "未激活",
    "Inventory / policy tightening": "库存 / 政策收紧",
    "Vintage production data not connected": "尚未接入实时历史生产数据",
    "Inflation shock": "通胀冲击",
    "Oil shock structure requires separate annotation": "油价冲击结构需单独标注",
    "Volcker cycle": "沃尔克周期",
    "Policy regime extreme": "极端政策环境",
    "Tech bubble": "科技泡沫",
    "Financial-cycle coverage incomplete": "金融周期覆盖不完整",
    "Credit crisis": "信用危机",
    "EXOGENOUS SHOCK": "外生冲击",
    "Shock-state break": "冲击后的状态断裂",
    "Economic State": "经济状态",
    "Peak Engine": "顶部引擎",
    "Trough Engine": "底部引擎",
    "Financial Cycle": "金融周期",
    "Temporal Cycle": "时间周期",
    "Historical Filters": "历史滤波",
    "1959Q1–2009Q3": "1959年Q1–2009年Q3",
    "demo-signal": "演示信号"
  },
  en: {
    "传统经济周期模型不能提前预测疫情本身；模型只能识别冲击发生后的经济状态断裂。": "Traditional economic-cycle models cannot predict the pandemic itself in advance; the model can only identify the state break after the shock occurs."
  }
};

function t(key) {
  return UI[state.lang][key] ?? key;
}

function localize(value) {
  if (value === null || value === undefined) return "—";
  return LABELS[state.lang][value] ?? value;
}

let adapter;
let data = {};
let chart;
let focusChart;
let eventChart;

init();

async function init() {
  Object.assign(state, normalizeUrlState(parseUrlState()));
  adapter = await createCycleDataAdapter();
  try {
    await loadAll();
    render();
  } catch (error) {
    renderError(error);
  }
}

async function loadAll() {
  const [current, timeline, turningPoints, indicators, historicalFit, backtests, drivers, cycleCards] = await Promise.all([
    adapter.getCurrentSnapshot(),
    adapter.getTimeline(state.range),
    adapter.getTurningPoints(),
    adapter.getIndicators(),
    adapter.getHistoricalFitMatrix(),
    adapter.getBacktestResults(),
    adapter.getDrivers(),
    adapter.getCycleCards()
  ]);
  data = {
    current,
    timeline,
    turningPoints,
    indicators,
    historicalFit,
    backtests,
    drivers,
    cycleCards,
    moduleStatus: adapter.getModuleStatus()
  };
}

function render() {
  document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
  document.title = state.lang === "zh" ? "经济周期" : "Economic Cycle";
  app.innerHTML = `
    ${Header()}
    <main class="page-shell">
      ${CurrentCycleOverview()}
      ${EconomicCycleTimeline()}
      ${IndicatorFocus()}
      ${CurrentDrivers()}
      ${HistoricalFitSection()}
      ${CycleEventStudy()}
      ${BacktestScoreboard()}
      ${ModelMethodology()}
    </main>
  `;
  bindEvents();
  renderCharts();
}

function Header() {
  const incomplete = Object.values(data.moduleStatus).some((module) => module.evidence === EvidenceStatus.PENDING);
  return `
    <header class="app-header">
      <div>
        <div class="eyebrow">${t("appEyebrow")}</div>
        <h1>${t("appTitle")}</h1>
      </div>
      <div class="header-meta">
        <label class="lang-switch">
          <span>${t("selectedLang")}</span>
          <select data-language>
            <option value="zh" ${state.lang === "zh" ? "selected" : ""}>${t("chinese")}</option>
            <option value="en" ${state.lang === "en" ? "selected" : ""}>${t("english")}</option>
          </select>
        </label>
        ${adapter.mode === "demo" ? `<span class="badge warning">${t("demo")}</span><span class="muted">${t("demoNote")}</span>` : ""}
        <span>${t("model")}: V${data.current.modelVersion}</span>
        <span>${t("dataUpdated")}: ${data.current.dataUpdatedAt}</span>
        ${incomplete ? `<span class="badge pending">${t("incomplete")}</span>` : ""}
      </div>
    </header>
  `;
}

function CurrentCycleOverview() {
  const current = data.current;
  return `
    <section class="section" aria-label="${t("currentCycle")}">
      <div class="overview-grid">
        <article class="panel hero-card">
          <div class="eyebrow">${t("currentCycle")}</div>
          <h2>${phaseText(current.phase)}</h2>
          ${phaseSubText(current.phase) ? `<p class="phase-cn">${phaseSubText(current.phase)}</p>` : ""}
          <div class="metric-row"><span>${t("cycleState")} ${MetricHelp("cycleState")}</span><strong>${displayMetric({ value: current.cycleState, evidence: current.cycleStateEvidence, formatter: signed })}</strong></div>
          <div class="metric-row"><span>${t("momentum")} ${MetricHelp("cycleMomentum")}</span><strong>${displayMetric({ value: current.cycleMomentum, evidence: current.cycleMomentumEvidence, formatter: signed })}</strong></div>
          ${current.confidence === null ? "" : `<div class="metric-row"><span>${t("confidence")}</span><strong>${percent(current.confidence)}</strong></div>`}
        </article>
        ${ProbabilityCard(t("peakProbability"), t("peakSubtitle"), current.peakProbability6m, "peakProbability")}
        ${ProbabilityCard(t("recessionProbability"), t("recessionSubtitle"), current.recessionProbability12m, "recessionProbability")}
        ${ProbabilityCard(t("troughProbability"), t("troughSubtitle"), current.troughProbability6m, "troughProbability")}
        <article class="panel compact-card">
          <div class="eyebrow">${t("momentum")} ${MetricHelp("cycleMomentum")}</div>
          <strong>${displayMetric({ value: current.cycleMomentum, evidence: current.cycleMomentumEvidence, formatter: signed })}</strong>
          <span class="muted">${t("fromData")}</span>
        </article>
        <article class="panel compact-card">
          <div class="eyebrow">${t("financialCycle")} ${MetricHelp("financialCycle")}</div>
          <strong>${displayMetric({ value: current.financialCycleRisk, evidence: current.financialCycleEvidence, formatter: (v) => `${v} / 100` })}</strong>
          <span class="muted">${t("creditHousingLeverage")}</span>
        </article>
        <article class="panel compact-card">
          <div class="eyebrow">${t("experimental")}</div>
          <strong>${t("temporalCycle")}</strong>
          <div class="mini-list">
            <span>${localize("Kitchin")} ${MetricHelp("kitchin")} <b class="badge experimental">${localize("EXPERIMENTAL")}</b> <b class="badge role">${localize("ENHANCEMENT")}</b> ${displayMetric({ value: current.kitchinAlignment, evidence: current.kitchinEvidence, formatter: (v) => `${v}` })}</span>
            <span>${localize("Armstrong")} ${MetricHelp("armstrong")} <b class="badge experimental">${localize("EXPERIMENTAL")}</b> <b class="badge role">${localize("EXCLUDED")}</b> ${displayMetric({ value: current.armstrongAlignment, evidence: current.armstrongEvidence, formatter: (v) => `${v}` })}</span>
          </div>
        </article>
      </div>
    </section>
  `;
}

function ProbabilityCard(title, subtitle, metric, helpKey = null) {
  const canSpark = metric.evidence === EvidenceStatus.VALIDATED && metric.value !== null;
  return `
    <article class="panel probability-card">
      <div class="eyebrow">${title} ${helpKey ? MetricHelp(helpKey) : ""}</div>
      <p>${subtitle}</p>
      <strong>${displayProbability(metric)}</strong>
      <span class="muted">${metric.change === null || metric.evidence !== EvidenceStatus.VALIDATED ? "—" : signed(Math.round(metric.change * 100), `% ${t("prior")}`)}</span>
      ${canSpark ? Sparkline(metric.history) : ""}
    </article>
  `;
}

function Sparkline(history) {
  const points = history.filter((item) => item.value !== null);
  if (!points.length) return "";
  const values = points.map((item) => item.value);
  const width = 140;
  const height = 34;
  const d = values.map((value, index) => {
    const x = (index / Math.max(values.length - 1, 1)) * width;
    const y = height - value * height;
    return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" aria-hidden="true"><path d="${d}"/></svg>`;
}

function EconomicCycleTimeline() {
  return `
    <section class="section timeline-section" aria-label="${t("timelineTitle")}">
      <div class="section-head">
        <div>
          <span class="index">02</span>
          <h2>${t("timelineTitle")}</h2>
        </div>
        <div class="toolbar">
          ${["5Y", "10Y", "20Y", "MAX"].map((range) => `<button class="tool-btn ${state.range === range ? "active" : ""}" data-range="${range}">${rangeLabel(range)}</button>`).join("")}
          <button class="tool-btn" data-reset>${t("reset")}</button>
        </div>
      </div>
      <div class="panel chart-panel">
        <div class="layer-control">
          ${LayerToggle("cycleState", t("cycleState"), true, "cycleState")}
          ${LayerToggle("peakProbability", t("peakProbability"), true, "peakProbability")}
          ${LayerToggle("troughProbability", t("troughProbability"), true, "troughProbability")}
          ${LayerToggle("financialCycle", t("financialCycle"), false, "financialCycle")}
          ${LayerToggle("nber", t("nberRecessions"))}
          ${LayerToggle("kitchin", t("kitchinExperimental"), true, "kitchin")}
          ${LayerToggle("armstrong", t("armstrongExperimental"), true, "armstrong")}
        </div>
        <div id="cycle-chart" class="chart"></div>
        <div class="turning-point-strip">
          ${data.turningPoints.map((point) => `<button class="tp-chip ${point.type.toLowerCase()}" data-turning-point="${point.id}">${point.type === "PEAK" ? "▼" : "▲"} ${monthLabel(point.officialDate)}</button>`).join("")}
        </div>
        ${HistoricalTurningPointPanel()}
      </div>
    </section>
  `;
}

function LayerToggle(key, label, hasData = true, helpKey = null) {
  const disabled = !hasData && key === "financialCycle";
  return `
    <label class="layer-item ${disabled ? "disabled" : ""}">
      <input type="checkbox" data-layer="${key}" ${state.layers[key] ? "checked" : ""} ${disabled ? "disabled" : ""} />
      <span>${label} ${helpKey ? MetricHelp(helpKey) : ""}</span>
      ${disabled ? `<em>${t("noValidatedData")}</em>` : ""}
    </label>
  `;
}

function HistoricalTurningPointPanel() {
  const point = data.turningPoints.find((item) => item.id === state.turningPoint);
  if (!point) return "";
  const validated = point.contributions.filter((item) => item.evidence === EvidenceStatus.VALIDATED);
  const experimental = point.contributions.filter((item) => item.evidence === EvidenceStatus.EXPERIMENTAL);
  const pending = point.contributions.filter((item) => item.evidence === EvidenceStatus.PENDING);
  return `
    <aside class="turning-panel">
      <button class="icon-btn close-panel" aria-label="关闭">×</button>
      <div class="eyebrow">${t("historicalTurningPoint")}</div>
      <h3>${point.type === "PEAK" ? t("nberPeak") : t("nberTrough")}</h3>
      <dl class="detail-grid">
        <dt>${t("officialDate")}</dt><dd>${monthLabel(point.officialDate)}</dd>
        <dt>${t("modelSignalWindow")}</dt><dd>${dateRange(point.modelSignalStart, point.modelSignalEnd)}</dd>
        <dt>${t("modelEstimatedDate")}</dt><dd>${point.modelEstimatedDate ? monthLabel(point.modelEstimatedDate) : "—"}</dd>
        <dt>${t("timingError")}</dt><dd>${point.timingErrorMonths === null ? "—" : signedMonths(point.timingErrorMonths)}</dd>
        <dt>${t("peakTroughProbability")}</dt><dd>${point.probabilityAtSignal === null ? "—" : percent(point.probabilityAtSignal)}</dd>
        <dt>${t("cycleState")}</dt><dd>${point.cycleStateAtPoint ?? "—"}</dd>
        <dt>${t("financialCycle")}</dt><dd>${localize("Pending Validation")}</dd>
      </dl>
      ${point.exogenousShock ? `<div class="shock">${t("exogenousShockText")}</div>` : ""}
      ${ContributionBlock(t("validatedSignals"), validated, true)}
      ${ContributionBlock(t("experimentalAlignment"), experimental, true)}
      ${ContributionBlock(t("pendingResearch"), pending, false)}
    </aside>
  `;
}

function ContributionBlock(title, rows, canFocus) {
  return `
    <div class="contribution-block">
      <h4>${title}</h4>
      ${rows.map((row) => `
        <button class="contribution-row" ${canFocus ? `data-indicator="${row.indicatorId}"` : ""}>
          <span>${localize(row.indicatorName)} ${IndicatorHelp(row.indicatorId)}</span>
          <b>${row.evidence === EvidenceStatus.PENDING ? localize("Pending Validation") : displayFitScore(row.fit)}</b>
          <small>${row.signalDate ? localize(row.signalDate) : "—"} · ${row.leadLagMonths === null ? "—" : signedMonths(row.leadLagMonths)} · ${row.grade ?? "—"}</small>
        </button>
      `).join("")}
    </div>
  `;
}

function IndicatorFocus() {
  const indicator = data.indicators.find((item) => item.id === state.indicator);
  if (!indicator || !state.indicator) return "";
  return `
    <section class="section" aria-label="${t("focus")}">
      <div class="section-head">
        <div>
          <span class="index">${t("focus")}</span>
          <h2>${displayIndicatorName(indicator)}</h2>
        </div>
        <button class="tool-btn" data-clear-focus>${t("backOverview")}</button>
      </div>
      <div class="panel focus-panel">
        <div class="focus-meta">
          ${Badge(indicator.evidence)} ${RoleBadge(indicator.coreRole)}
          <span>${t("target")} ${localize(indicator.target)}</span>
          <span>${t("grade")} ${indicator.grade ?? "—"}</span>
          <span>AUC ${indicator.auc ?? "—"}</span>
          <span>${t("brier")} ${indicator.brier ?? "—"}</span>
          <span>${t("avgLead")} ${indicator.avgLeadMonths ?? "—"}</span>
          <span>${t("falseSignals")} ${indicator.falseSignalsPerDecade ?? "—"}</span>
        </div>
        <div class="focus-explanation">${IndicatorExplanation(indicator)}</div>
        <div class="tabs">
          <button class="tool-btn ${state.view !== "overlay" ? "active" : ""}" data-focus-view="timeline">${t("timeline")}</button>
          <button class="tool-btn ${state.view === "overlay" ? "active" : ""}" data-focus-view="overlay">${t("fitOverlay")}</button>
        </div>
        <div id="focus-chart" class="chart focus-chart"></div>
      </div>
    </section>
  `;
}

function CurrentDrivers() {
  const validIncreasing = data.drivers.increasing.filter((row) => row.evidence === EvidenceStatus.VALIDATED);
  const validReducing = data.drivers.reducing.filter((row) => row.evidence === EvidenceStatus.VALIDATED);
  return `
    <section class="section" aria-label="${t("currentDrivers")}">
      <div class="section-head"><div><span class="index">03</span><h2>${t("currentDrivers")}</h2></div></div>
      <div class="two-col">
        ${DriverPanel(t("increasingRisk"), validIncreasing)}
        ${DriverPanel(t("reducingRisk"), validReducing)}
      </div>
    </section>
  `;
}

function DriverPanel(title, rows) {
  return `
    <article class="panel">
      <h3>${title}</h3>
      <div class="table compact">
        ${rows.map((row) => `<div><span>${localize(row.indicator)} ${IndicatorHelp(row.indicatorId)}</span><strong>${signed(row.contribution)}</strong><em>${localize(row.direction)}</em></div>`).join("")}
      </div>
    </article>
  `;
}

function HistoricalFitSection() {
  const groups = [EvidenceStatus.VALIDATED, EvidenceStatus.EXPERIMENTAL, EvidenceStatus.PENDING];
  return `
    <section class="section" aria-label="${t("historicalFit")}">
      <div class="section-head"><div><span class="index">04</span><h2>${t("historicalFit")}</h2></div></div>
      <div class="panel matrix-panel">
        <div class="matrix-scroll">
          <table class="matrix">
            <thead><tr><th>${t("indicator")}</th>${data.turningPoints.slice(-10).map((point) => `<th>${localize(point.type)}<br>${point.officialDate.slice(0, 7)}</th>`).join("")}</tr></thead>
            <tbody>
              ${groups.map((group) => MatrixGroup(group)).join("")}
            </tbody>
          </table>
        </div>
      </div>
      <div class="cycle-card-grid">
        ${data.cycleCards.map((card) => `
          <article class="panel cycle-card">
            <h3>${card.period}</h3>
            <p><b>${t("peak")}</b> ${card.peak}</p>
            <p><b>${t("trough")}</b> ${card.trough}</p>
            <p><b>${t("cycleType")}</b> ${localize(card.cycleType)}</p>
            <p><b>${t("bestSignals")}</b> ${localizeList(card.bestSignals)}</p>
            <p><b>${t("modelWeakness")}</b> ${localize(card.weakness)}</p>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function MatrixGroup(evidence) {
  const indicators = data.indicators.filter((item) => item.evidence === evidence);
  return `
    <tr class="group-row"><td colspan="${data.turningPoints.slice(-10).length + 1}">${localize(evidence)}</td></tr>
    ${indicators.map((indicator) => `
      <tr>
        <th>${displayIndicatorShort(indicator)} ${IndicatorHelp(indicator.id)}</th>
        ${data.turningPoints.slice(-10).map((point) => MatrixCell(indicator, point)).join("")}
      </tr>
    `).join("")}
  `;
}

function MatrixCell(indicator, point) {
  const cell = data.historicalFit.find((item) => item.indicatorId === indicator.id && item.turningPointId === point.id);
  if (indicator.evidence === EvidenceStatus.PENDING) return `<td><button class="matrix-cell pending" data-pending>${t("pending")}</button></td>`;
  if (!cell) return `<td><span class="empty-cell">—</span></td>`;
  const value = cell.fit?.value;
  const style = value === null ? "" : `style="--fit:${value}"`;
  return `<td><button class="matrix-cell ${indicator.evidence.toLowerCase()}" ${style} data-indicator="${indicator.id}" title="${displayIndicatorName(indicator)} · ${point.id} · ${displayFitScore(cell.fit)}">${value ?? "—"}</button></td>`;
}

function CycleEventStudy() {
  return `
    <section class="section" aria-label="${t("eventStudy")}">
      <div class="section-head">
        <div><span class="index">05</span><h2>${t("eventStudy")}</h2></div>
        <div class="toolbar">
          <select data-event-indicator>${data.indicators.filter((item) => item.evidence !== EvidenceStatus.PENDING).map((item) => `<option value="${item.id}" ${item.id === state.indicator ? "selected" : ""}>${displayIndicatorShort(item)}</option>`).join("")}</select>
          <button class="tool-btn ${state.eventStudy === "PEAK" ? "active" : ""}" data-event-target="PEAK">${t("peaks")}</button>
          <button class="tool-btn ${state.eventStudy === "TROUGH" ? "active" : ""}" data-event-target="TROUGH">${t("troughs")}</button>
        </div>
      </div>
      <div class="panel event-panel">
        <div id="event-chart" class="chart event-chart"></div>
        <div id="event-stats" class="event-stats"></div>
      </div>
    </section>
  `;
}

function BacktestScoreboard() {
  return `
    <section class="section" aria-label="${t("backtest")}">
      <div class="section-head"><div><span class="index">06</span><h2>${t("backtest")}</h2></div></div>
      <div class="panel matrix-scroll">
        <table class="scoreboard">
          <thead><tr><th>${t("model")} / ${t("indicator")}</th><th>${t("target")}</th><th>${t("evidence")}</th><th>${t("role")}</th><th>${t("sample")}</th><th>AUC</th><th>${t("brier")}</th><th>${t("avgLead")}</th><th>${t("hit3m")}</th><th>${t("hit6m")}</th><th>${t("falseSignals")}</th><th>${t("grade")}</th></tr></thead>
          <tbody>
            ${data.backtests.map((item) => `
              <tr>
                <td>${displayIndicatorName(item)} ${IndicatorHelp(item.id)}</td><td>${localize(item.target)}</td><td>${Badge(item.evidence)}</td><td>${RoleBadge(item.coreRole)}</td><td>${localize("1959Q1–2009Q3")}</td>
                <td>${item.evidence === EvidenceStatus.PENDING ? localize("Pending Validation") : item.auc ?? "—"}</td><td>${item.brier ?? "—"}</td><td>${item.avgLeadMonths ?? "—"}</td><td>${item.hitRate3m === null ? "—" : percent(item.hitRate3m)}</td><td>${item.hitRate6m === null ? "—" : percent(item.hitRate6m)}</td><td>${item.falseSignalsPerDecade ?? "—"}</td><td>${item.grade ?? "—"}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function ModelMethodology() {
  return `
    <section class="section" aria-label="${t("modelMethodology")}">
      <details class="panel methodology">
        <summary><span class="index">07</span> ${t("modelMethodology")}</summary>
        <div class="method-grid">
          <div><b>${t("modelVersion")}</b><span>V${data.current.modelVersion}</span></div>
          <div><b>${t("schemaVersion")}</b><span>${adapter.schemaVersion}</span></div>
          <div><b>${t("dataUpdated")}</b><span>${data.current.dataUpdatedAt}</span></div>
          <div><b>${t("dataMode")}</b><span>${adapter.mode}</span></div>
        </div>
        <div class="module-list">
          ${Object.entries(data.moduleStatus).map(([name, status]) => `<div><span>${localize(name)}</span>${Badge(status.evidence)} ${RoleBadge(status.role)}</div>`).join("")}
        </div>
      </details>
    </section>
  `;
}

function renderCharts() {
  renderCycleChart();
  renderFocusChart();
  renderEventChart();
}

function renderCycleChart() {
  const element = document.querySelector("#cycle-chart");
  if (!element || !window.echarts) {
    if (element) element.innerHTML = `<div class="chart-fallback">${t("dataUnavailable")}</div>`;
    return;
  }
  chart?.dispose();
  chart = echarts.init(element, null, { renderer: "canvas" });
  const recessionAreas = buildRecessionAreas(data.timeline);
  const peakScatter = data.turningPoints.filter((point) => point.type === "PEAK").map((point) => [point.officialDate, 88, point.id]);
  const troughScatter = data.turningPoints.filter((point) => point.type === "TROUGH").map((point) => [point.officialDate, -88, point.id]);
  chart.setOption({
    backgroundColor: "transparent",
    tooltip: { trigger: "axis", axisPointer: { type: "cross" }, formatter: chartTooltip },
    axisPointer: { link: [{ xAxisIndex: "all" }] },
    grid: [0, 1, 2, 3, 4].map((_, index) => ({ left: 58, right: 28, top: 30 + index * 108, height: 78 })),
    xAxis: [0, 1, 2, 3, 4].map((_, index) => ({ type: "time", gridIndex: index, axisLabel: { color: "#667085", show: index === 4 }, axisLine: { lineStyle: { color: "rgba(255,255,255,.12)" } } })),
    yAxis: [
      { type: "value", gridIndex: 0, min: -100, max: 100, axisLabel: { color: "#98A2B3" }, splitLine: { lineStyle: { color: "rgba(255,255,255,.08)" } } },
      ...[1, 2, 3, 4].map((index) => ({ type: "value", gridIndex: index, min: 0, max: 1, axisLabel: { color: "#98A2B3" }, splitLine: { lineStyle: { color: "rgba(255,255,255,.08)" } } }))
    ],
    dataZoom: [{ type: "inside", xAxisIndex: [0, 1, 2, 3, 4] }, { type: "slider", xAxisIndex: [0, 1, 2, 3, 4], bottom: 8, height: 22 }],
    series: [
      state.layers.cycleState ? line(t("cycleState"), 0, data.timeline.map((point) => [point.date, point.cycleState]), SERIES_COLORS.cycleState, { markLine: { symbol: "none", data: [{ yAxis: 0 }], lineStyle: { color: "rgba(255,255,255,.28)" } } }) : null,
      state.layers.peakProbability ? line(t("peakProbability"), 1, data.timeline.map((point) => [point.date, point.peakProbability]), SERIES_COLORS.peakProbability) : null,
      state.layers.troughProbability ? line(t("troughProbability"), 2, data.timeline.map((point) => [point.date, point.troughProbability]), SERIES_COLORS.troughProbability) : null,
      state.layers.financialCycle ? line(t("financialCycle"), 3, data.timeline.map((point) => [point.date, point.financialCycleRisk]), SERIES_COLORS.financialCycle) : null,
      state.layers.kitchin ? line(t("kitchinExperimental"), 4, data.timeline.map((point) => [point.date, point.kitchinPhase / 100]), SERIES_COLORS.experimental) : null,
      state.layers.armstrong ? line(t("armstrongExperimental"), 4, data.timeline.map((point) => [point.date, point.armstrongPhase / 100]), "#7AA2FF") : null,
      state.layers.nber ? scatter(t("nberPeak"), peakScatter, "▼", SERIES_COLORS.peakProbability) : null,
      state.layers.nber ? scatter(t("nberTrough"), troughScatter, "▲", SERIES_COLORS.troughProbability) : null,
      state.layers.nber ? { name: t("nberRecessions"), type: "line", xAxisIndex: 0, yAxisIndex: 0, data: [], markArea: { itemStyle: { color: "rgba(234,91,91,.10)" }, data: recessionAreas } } : null
    ].filter(Boolean)
  });
  chart.on("click", (params) => {
    if (params.data?.[2]) setTurningPoint(params.data[2]);
  });
}

function renderFocusChart() {
  const element = document.querySelector("#focus-chart");
  if (!element || !window.echarts) return;
  const indicator = data.indicators.find((item) => item.id === state.indicator);
  if (!indicator) return;
  focusChart?.dispose();
  focusChart = echarts.init(element);
  const signalRows = data.historicalFit.filter((item) => item.indicatorId === indicator.id && item.signalDate);
  const hasRealSeries = indicator.series?.length > 0;
  const baseSeries = hasRealSeries
    ? [
        { name: displayIndicatorShort(indicator), type: "line", data: indicator.series.map((point) => [point.date, point.value]), lineStyle: { color: SERIES_COLORS.peakProbability, width: 2 }, symbol: "none" },
        { name: t("nberPeak"), type: "scatter", data: data.turningPoints.filter((point) => point.type === "PEAK").map((point) => [point.officialDate, 76]), symbol: "▼", symbolSize: 12, itemStyle: { color: SERIES_COLORS.peakProbability } }
      ]
    : [
        { name: t("cycleState"), type: "line", data: data.timeline.map((point) => [point.date, point.cycleState]), lineStyle: { color: "rgba(232,237,245,.35)" }, symbol: "none" },
        { name: displayIndicatorShort(indicator), type: "line", data: data.timeline.map((point, i) => [point.date, focusValue(indicator, point, i)]), lineStyle: { color: indicator.evidence === EvidenceStatus.EXPERIMENTAL ? SERIES_COLORS.experimental : SERIES_COLORS.peakProbability, width: 2 }, symbol: "none" },
        ...(state.view === "overlay" ? signalRows.map((row) => ({ name: t("leadLag"), type: "line", data: overlayLine(row), lineStyle: { color: row.leadLagMonths <= 0 ? "#37C99E" : "#D8B15A", type: row.leadLagMonths <= 0 ? "solid" : "dashed" }, symbol: "none" })) : [])
      ];
  focusChart.setOption({
    backgroundColor: "transparent",
    tooltip: { trigger: "axis" },
    grid: { left: 52, right: 24, top: 24, bottom: 42 },
    xAxis: { type: "time", axisLabel: { color: "#667085" } },
    yAxis: { type: "value", min: hasRealSeries ? null : -100, max: hasRealSeries ? null : 100, scale: hasRealSeries, axisLabel: { color: "#98A2B3" }, splitLine: { lineStyle: { color: "rgba(255,255,255,.08)" } } },
    series: [
      ...baseSeries,
      { name: t("signalDate"), type: "scatter", data: signalRows.map((row) => [row.signalDate, 76]), symbolSize: 9, itemStyle: { color: "#37C99E" } }
    ]
  });
}

async function renderEventChart() {
  const element = document.querySelector("#event-chart");
  const statsElement = document.querySelector("#event-stats");
  if (!element || !window.echarts) return;
  const series = await adapter.getEventStudy(state.indicator || "cycle-state", state.eventStudy);
  eventChart?.dispose();
  eventChart = echarts.init(element);
  eventChart.setOption({
    backgroundColor: "transparent",
    tooltip: { trigger: "axis" },
    grid: { left: 48, right: 20, top: 24, bottom: 36 },
    xAxis: { type: "category", data: series.xMonths.map((month) => `T${month >= 0 ? "+" : ""}${month}M`), axisLabel: { color: "#667085" } },
    yAxis: { type: "value", axisLabel: { color: "#98A2B3" }, splitLine: { lineStyle: { color: "rgba(255,255,255,.08)" } } },
    series: [
      ...series.events.map((event) => ({ name: event.turningPointId, type: "line", data: event.values, symbol: "none", lineStyle: { color: "rgba(91,140,255,.22)", width: 1 } })),
      { name: "25–75%", type: "line", data: series.q75, symbol: "none", lineStyle: { opacity: 0 }, areaStyle: { color: "rgba(91,140,255,.12)", origin: "start" } },
      { name: state.lang === "zh" ? "中位数" : "Median", type: "line", data: series.median, symbol: "none", lineStyle: { color: "#E8EDF5", width: 3 } }
    ]
  });
  statsElement.innerHTML = `
    <div><b>${t("cyclesIncluded")}</b><span>${series.stats.cyclesIncluded}</span></div>
    <div><b>${t("medianLead")}</b><span>${series.stats.medianLeadMonths ?? "—"}</span></div>
    <div><b>${t("hit3m")}</b><span>${series.stats.hitRate3m === null ? "—" : percent(series.stats.hitRate3m)}</span></div>
    <div><b>${t("hit6m")}</b><span>${series.stats.hitRate6m === null ? "—" : percent(series.stats.hitRate6m)}</span></div>
    <div><b>AUC</b><span>${series.stats.auc ?? "—"}</span></div>
    <div><b>${t("falseSignals")}</b><span>${series.stats.falseSignalsPerDecade ?? "—"}</span></div>
  `;
}

function bindEvents() {
  document.querySelector("[data-language]")?.addEventListener("change", (event) => {
    state.lang = event.target.value;
    localStorage.setItem("cycle-lang", state.lang);
    render();
  });
  document.querySelectorAll("[data-range]").forEach((button) => button.addEventListener("click", async () => {
    state.range = button.dataset.range;
    data.timeline = await adapter.getTimeline(state.range);
    syncUrl();
    render();
  }));
  document.querySelector("[data-reset]")?.addEventListener("click", async () => {
    Object.assign(state, { range: "20Y", turningPoint: null, indicator: "cycle-state", view: "timeline", eventStudy: "PEAK" });
    data.timeline = await adapter.getTimeline(state.range);
    syncUrl();
    render();
  });
  document.querySelectorAll("[data-layer]").forEach((input) => input.addEventListener("change", () => {
    state.layers[input.dataset.layer] = input.checked;
    renderCycleChart();
  }));
  document.querySelectorAll("[data-turning-point]").forEach((button) => button.addEventListener("click", () => setTurningPoint(button.dataset.turningPoint)));
  document.querySelector(".close-panel")?.addEventListener("click", () => setTurningPoint(null));
  document.querySelectorAll("[data-indicator]").forEach((button) => button.addEventListener("click", () => setIndicator(button.dataset.indicator)));
  document.querySelectorAll("[data-focus-view]").forEach((button) => button.addEventListener("click", () => {
    state.view = button.dataset.focusView;
    syncUrl();
    render();
  }));
  document.querySelector("[data-clear-focus]")?.addEventListener("click", () => setIndicator("cycle-state"));
  document.querySelectorAll("[data-event-target]").forEach((button) => button.addEventListener("click", () => {
    state.eventStudy = button.dataset.eventTarget;
    syncUrl();
    render();
  }));
  document.querySelector("[data-event-indicator]")?.addEventListener("change", (event) => setIndicator(event.target.value));
  bindInfoHints();
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      state.view = "timeline";
      state.turningPoint = null;
      hideInfoTooltip();
      syncUrl();
      render();
    }
  }, { once: true });
}

function bindInfoHints() {
  document.querySelectorAll(".info-hint").forEach((hint) => {
    hint.addEventListener("mouseenter", () => showInfoTooltip(hint));
    hint.addEventListener("mouseleave", hideInfoTooltip);
    hint.addEventListener("focus", () => showInfoTooltip(hint));
    hint.addEventListener("blur", hideInfoTooltip);
    hint.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      showInfoTooltip(hint);
    });
  });
}

function showInfoTooltip(hint) {
  const text = hint.getAttribute("aria-label");
  if (!text) return;
  const tooltip = ensureInfoTooltip();
  tooltip.textContent = text;
  tooltip.dataset.source = text;
  tooltip.hidden = false;
  positionInfoTooltip(hint, tooltip);
}

function hideInfoTooltip() {
  const tooltip = document.querySelector(".info-tooltip");
  if (tooltip) tooltip.hidden = true;
}

function ensureInfoTooltip() {
  let tooltip = document.querySelector(".info-tooltip");
  if (!tooltip) {
    tooltip = document.createElement("div");
    tooltip.className = "info-tooltip";
    tooltip.hidden = true;
    document.body.appendChild(tooltip);
  }
  return tooltip;
}

function positionInfoTooltip(hint, tooltip) {
  const rect = hint.getBoundingClientRect();
  const margin = 12;
  const width = Math.min(360, window.innerWidth - margin * 2);
  tooltip.style.maxWidth = `${width}px`;
  const size = tooltip.getBoundingClientRect();
  const left = Math.min(Math.max(rect.left + rect.width / 2 - size.width / 2, margin), window.innerWidth - size.width - margin);
  const below = rect.bottom + 8;
  const above = rect.top - size.height - 8;
  const top = below + size.height <= window.innerHeight - margin ? below : Math.max(margin, above);
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function setTurningPoint(id) {
  state.turningPoint = id;
  syncUrl();
  render();
}

function setIndicator(id) {
  const indicator = data.indicators.find((item) => item.id === id);
  if (!indicator || indicator.evidence === EvidenceStatus.PENDING) return;
  state.indicator = id;
  syncUrl();
  render();
}

function syncUrl() {
  writeUrlState({
    range: state.range,
    turningPoint: state.turningPoint,
    indicator: state.indicator,
    view: state.view,
    eventStudy: state.eventStudy.toLowerCase()
  });
}

function renderError(error) {
  app.innerHTML = `<main class="page-shell"><section class="panel error-state"><h1>${t("dataUnavailable")}</h1><p>${localize(error.message)}</p><button onclick="location.reload()">${t("retry")}</button></section></main>`;
}

function chartTooltip(params) {
  const first = params[0];
  const axisMonth = toYearMonth(first.axisValue);
  const point = data.timeline.find((item) => toYearMonth(item.date) === axisMonth);
  const nber = data.turningPoints.find((item) => toYearMonth(item.officialDate) === axisMonth);
  if (!point) return "";
  return `
    <b>${monthLabel(point.date)}</b><br><br>
    ${t("cycleState")}<br>${point.cycleState ?? "—"}<br><br>
    ${t("peakProbability")}<br>${point.peakProbability === null ? "—" : percent(point.peakProbability)}<br><br>
    ${t("troughProbability")}<br>${point.troughProbability === null ? "—" : percent(point.troughProbability)}<br><br>
    ${t("financialCycle")}<br>${localize("Pending Validation")}<br><br>
    NBER<br>${nber ? localize(nber.type) : "—"}
  `;
}

function line(name, gridIndex, values, color, extra = {}) {
  return {
    name,
    type: "line",
    xAxisIndex: gridIndex,
    yAxisIndex: gridIndex,
    data: values,
    symbol: "none",
    connectNulls: false,
    lineStyle: { color, width: 2 },
    itemStyle: { color },
    ...extra
  };
}

function scatter(name, values, symbol, color) {
  return { name, type: "scatter", xAxisIndex: 0, yAxisIndex: 0, data: values, symbol, symbolSize: 16, itemStyle: { color } };
}

function focusValue(indicator, point, index) {
  if (indicator.id === "cycle-state") return point.cycleState;
  if (indicator.id === "monetary-overheat") return Math.round((point.peakProbability ?? 0) * 120 - 35);
  if (indicator.id === "trough-inflection") return point.troughProbability === null ? null : Math.round(point.troughProbability * 120 - 45);
  if (indicator.id === "kitchin-35y") return point.kitchinPhase - 50;
  if (indicator.id === "armstrong-86y") return point.armstrongPhase - 50;
  return null;
}

function overlayLine(row) {
  const point = data.turningPoints.find((item) => item.id === row.turningPointId);
  if (!point || !row.signalDate) return [];
  return [[row.signalDate, 70], [point.officialDate, 70]];
}

function MetricHelp(key) {
  const help = METRIC_HELP[key]?.[state.lang];
  return help ? InfoHint([help.summary, help.interpretation, help.role]) : "";
}

function IndicatorHelp(indicatorId) {
  const indicator = data.indicators.find((item) => item.id === indicatorId);
  const help = indicator?.help?.[state.lang];
  return help ? InfoHint(indicatorHelpParts(help)) : "";
}

function IndicatorExplanation(indicator) {
  const help = indicator.help?.[state.lang];
  if (!help) return "";
  return indicatorHelpParts(help).map(escapeHtml).join("<br>");
}

function InfoHint(parts) {
  const text = parts.filter(Boolean).join(" ");
  const escaped = escapeHtml(text);
  return `
    <span class="info-hint" tabindex="0" aria-label="${escaped}">
      ⓘ
      <span class="info-hint-popup">${escaped}</span>
    </span>
  `;
}

function indicatorHelpParts(help) {
  return [
    help.description,
    help.interpretation,
    help.validatedUse ?? localize("Pending Validation")
  ];
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function Badge(evidence) {
  const label = evidence === EvidenceStatus.HISTORICAL_ONLY ? "HISTORICAL ONLY" : evidence;
  return `<span class="badge ${evidence.toLowerCase()}">${localize(label)}</span>`;
}

function RoleBadge(role) {
  return `<span class="badge role">${localize(ROLE_LABELS[role] ?? role)}</span>`;
}

function phaseText(phase) {
  if (!phase) return "—";
  if (state.lang === "zh") return PHASE_LABELS[phase] ?? "—";
  return phase.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());
}

function phaseSubText(phase) {
  return "";
}

function monthLabel(date) {
  if (!date) return "—";
  const parsed = new Date(date);
  if (state.lang === "zh") return parsed.toLocaleString("zh-CN", { year: "numeric", month: "short", timeZone: "UTC" });
  return parsed.toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
}

function dateRange(start, end) {
  if (!start || !end) return "—";
  return `${monthLabel(start)} → ${monthLabel(end)}`;
}

function normalizeUrlState(urlState) {
  return {
    ...urlState,
    eventStudy: (urlState.eventStudy || "peak").toUpperCase()
  };
}

function displayMetric(args) {
  return localize(metricDisplay(args));
}

function displayProbability(metric) {
  return localize(probabilityDisplay(metric));
}

function displayFitScore(fit) {
  return localize(fitScoreDisplay(fit));
}

function displayIndicatorName(indicator) {
  return localize(indicator.name);
}

function displayIndicatorShort(indicator) {
  return localize(indicator.shortName);
}

function localizeList(value) {
  return String(value)
    .split(", ")
    .map((part) => localize(part))
    .join(state.lang === "zh" ? "、" : ", ");
}

function rangeLabel(range) {
  if (state.lang === "en") return range;
  return { "5Y": "5年", "10Y": "10年", "20Y": "20年", MAX: "全部" }[range] ?? range;
}

function signedMonths(value) {
  return signed(value, state.lang === "zh" ? "月" : "m");
}
