import { SUPPORTED_SCHEMA_VERSION, TARGET_MODEL_VERSION, TimeRange } from "./contracts.js";
import { validateEnvelope } from "./validation.js";

const API_ENDPOINTS = {
  current: "/current",
  timeline: "/timeline",
  turningPoints: "/turning-points",
  indicators: "/indicators",
  historicalFit: "/historical-fit",
  eventStudy: "/event-study",
  backtests: "/backtests"
};

export async function createCycleDataAdapter(mode = getConfiguredDataMode()) {
  if (mode === "demo") return createDemoCycleDataAdapter();
  if (mode === "production") return createProductionCycleDataAdapter();
  throw new Error("CYCLE_DATA_MODE must be demo or production");
}

export function getConfiguredDataMode() {
  const browserMode = globalThis.CYCLE_DATA_MODE;
  const processMode = globalThis.process?.env?.CYCLE_DATA_MODE;
  return browserMode || processMode || "demo";
}

export async function createDemoCycleDataAdapter() {
  const module = await import("../mock/mock-cycle-data.js");
  const data = module.demoCycleData;
  return {
    mode: "demo",
    schemaVersion: SUPPORTED_SCHEMA_VERSION,
    modelVersion: TARGET_MODEL_VERSION,
    async getCurrentSnapshot() {
      return data.current;
    },
    async getTimeline(range = "20Y") {
      return filterTimeline(data.timeline, range);
    },
    async getTurningPoints() {
      return data.turningPoints;
    },
    async getIndicators() {
      return data.indicators;
    },
    async getHistoricalFitMatrix() {
      return data.historicalFit;
    },
    async getEventStudy(indicatorId, target) {
      const key = `${indicatorId}:${target}`;
      return data.eventStudies[key] ?? data.eventStudies[`cycle-state:${target}`];
    },
    async getBacktestResults() {
      return data.indicators;
    },
    async getDrivers() {
      return data.currentDrivers;
    },
    async getCycleCards() {
      return data.historicalCycles;
    },
    getModuleStatus() {
      return data.moduleStatus;
    }
  };
}

export function createProductionCycleDataAdapter(fetcher = fetch) {
  async function load(endpoint, query = "") {
    const response = await fetcher(`${endpoint}${query}`);
    if (!response.ok) throw new Error("Data unavailable");
    const envelope = await response.json();
    const result = validateEnvelope(envelope);
    if (!result.ok) throw new Error(result.error);
    return result.data;
  }

  return {
    mode: "production",
    schemaVersion: SUPPORTED_SCHEMA_VERSION,
    modelVersion: TARGET_MODEL_VERSION,
    async getCurrentSnapshot() {
      return load(API_ENDPOINTS.current);
    },
    async getTimeline(range = "20Y") {
      return load(API_ENDPOINTS.timeline, `?range=${encodeURIComponent(range)}`);
    },
    async getTurningPoints() {
      return load(API_ENDPOINTS.turningPoints);
    },
    async getIndicators() {
      return load(API_ENDPOINTS.indicators);
    },
    async getHistoricalFitMatrix() {
      return load(API_ENDPOINTS.historicalFit);
    },
    async getEventStudy(indicatorId, target) {
      return load(API_ENDPOINTS.eventStudy, `?indicator=${encodeURIComponent(indicatorId)}&target=${target}`);
    },
    async getBacktestResults() {
      return load(API_ENDPOINTS.backtests);
    },
    async getDrivers() {
      return { increasing: [], reducing: [] };
    },
    async getCycleCards() {
      return [];
    },
    getModuleStatus() {
      return {};
    }
  };
}

export function filterTimeline(timeline, range) {
  if (range === "MAX" || !TimeRange[range]) return timeline;
  const years = TimeRange[range];
  const last = new Date(timeline[timeline.length - 1].date);
  const cutoff = new Date(last);
  cutoff.setFullYear(last.getFullYear() - years);
  return timeline.filter((point) => new Date(point.date) >= cutoff);
}
