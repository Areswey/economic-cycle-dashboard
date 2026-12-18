export const TARGET_MODEL_VERSION = "3.0";
export const SUPPORTED_SCHEMA_VERSION = "1.0.0";

export const EvidenceStatus = Object.freeze({
  VALIDATED: "VALIDATED",
  EXPERIMENTAL: "EXPERIMENTAL",
  PENDING: "PENDING",
  HISTORICAL_ONLY: "HISTORICAL_ONLY"
});

export const CoreRole = Object.freeze({
  CORE: "CORE",
  ENHANCEMENT: "ENHANCEMENT",
  OBSERVATION: "OBSERVATION",
  EXCLUDED_FROM_CORE: "EXCLUDED_FROM_CORE"
});

export const Grade = Object.freeze({
  A: "A",
  B: "B",
  C: "C",
  D: "D",
  EXP: "EXP"
});

export const CyclePhase = Object.freeze({
  EARLY_RECOVERY: "EARLY_RECOVERY",
  EXPANSION: "EXPANSION",
  LATE_EXPANSION: "LATE_EXPANSION",
  PEAK_RISK: "PEAK_RISK",
  CONTRACTION: "CONTRACTION",
  TROUGH_FORMATION: "TROUGH_FORMATION"
});

export const PHASE_LABELS = Object.freeze({
  EARLY_RECOVERY: "早期复苏",
  EXPANSION: "扩张",
  LATE_EXPANSION: "晚周期扩张",
  PEAK_RISK: "顶部风险",
  CONTRACTION: "收缩",
  TROUGH_FORMATION: "底部形成"
});

export const EVIDENCE_LABELS = Object.freeze({
  VALIDATED: "Validated",
  EXPERIMENTAL: "Experimental",
  PENDING: "Pending Validation",
  HISTORICAL_ONLY: "Historical Fit Only"
});

export const ROLE_LABELS = Object.freeze({
  CORE: "CORE",
  ENHANCEMENT: "ENHANCEMENT",
  OBSERVATION: "OBSERVATION",
  EXCLUDED_FROM_CORE: "EXCLUDED"
});

export const TimeRange = Object.freeze({
  "5Y": 5,
  "10Y": 10,
  "20Y": 20,
  MAX: Infinity
});

export const SERIES_COLORS = Object.freeze({
  cycleState: "#E8EDF5",
  peakProbability: "#F59E57",
  troughProbability: "#9A76E8",
  financialCycle: "#D55B78",
  experimental: "#5B8CFF"
});

export const METRIC_HELP = Object.freeze({
  cycleState: {
    zh: { summary: "综合实体经济状态指标。", interpretation: "数值越高表示扩张状态越强；越低表示收缩状态越强。", role: "当前经济周期状态。" },
    en: { summary: "Composite indicator of the current real-economy state.", interpretation: "Higher values indicate stronger expansion; lower values indicate stronger contraction.", role: "Current economic-cycle state." }
  },
  cycleMomentum: {
    zh: { summary: "Cycle State的变化动能。", interpretation: "上升表示周期状态改善；下降表示周期状态恶化。", role: "判断经济状态正在改善还是转弱。" },
    en: { summary: "Momentum of change in Cycle State.", interpretation: "A rising value indicates improving cycle conditions; a falling value indicates deterioration.", role: "Shows whether the economic state is improving or weakening." }
  },
  peakProbability: {
    zh: { summary: "现有Peak Engine给出的未来6个月顶部风险。", interpretation: "数值越高表示模型识别到的顶部风险越高。", role: "顶部风险；只解释现有模型结果，不代表确定性预测。" },
    en: { summary: "Six-month peak risk produced by the existing Peak Engine.", interpretation: "A higher value means the model is detecting greater peak risk.", role: "Peak risk; this describes the existing model output and is not a deterministic forecast." }
  },
  recessionProbability: {
    zh: { summary: "现有模型给出的未来12个月衰退风险。", interpretation: "数值越高表示模型识别到的衰退风险越高。", role: "衰退风险。" },
    en: { summary: "Twelve-month recession risk produced by the existing model.", interpretation: "A higher value means the model is detecting greater recession risk.", role: "Recession risk." }
  },
  troughProbability: {
    zh: { summary: "现有Trough Engine给出的未来6个月底部风险。", interpretation: "数值越高表示模型识别到的底部形成概率越高。", role: "底部风险；PENDING时不得解释具体数值。" },
    en: { summary: "Six-month trough-formation risk produced by the existing Trough Engine.", interpretation: "A higher value means the model is detecting a greater probability of trough formation.", role: "Trough risk; no numeric interpretation is allowed while the result is PENDING." }
  },
  financialCycle: {
    zh: { summary: "金融周期风险层。", interpretation: "用于观察信用、杠杆和金融条件；当前未完成正式验证时只显示Pending Validation。", role: "金融周期。" },
    en: { summary: "Financial-cycle risk layer.", interpretation: "Used to observe credit, leverage, and financial conditions; while formal validation is incomplete, show Pending Validation only.", role: "Financial cycle." }
  },
  kitchin: {
    zh: { summary: "3.5年Kitchin周期实验项。", interpretation: "仅表示实验性周期相位对齐，不作为独立正式顶底结论。", role: "Experimental / Enhancement。" },
    en: { summary: "Experimental 3.5-year Kitchin-cycle item.", interpretation: "Represents experimental cycle-phase alignment only and is not an independent validated turning-point conclusion.", role: "Experimental / Enhancement." }
  },
  armstrong: {
    zh: { summary: "8.6年Armstrong周期实验项。", interpretation: "仅作为实验观察，不进入核心模型。", role: "Experimental / Excluded From Core。" },
    en: { summary: "Experimental 8.6-year Armstrong-cycle item.", interpretation: "Used only as an experimental observation and excluded from the core model.", role: "Experimental / Excluded From Core." }
  }
});

export const PENDING_RESEARCH = [
  "Yield Curve",
  "SLOOS",
  "Corporate Credit Spread",
  "Housing",
  "Credit-to-GDP Gap",
  "DSR",
  "NFCI"
];
