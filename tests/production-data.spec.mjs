import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createProductionCycleDataAdapter } from "../src/data/adapters.js";
import { SUPPORTED_SCHEMA_VERSION, TARGET_MODEL_VERSION } from "../src/data/contracts.js";

test("Production Adapter 成功读取正式 Envelope", async () => {
  const adapter = createProductionCycleDataAdapter(async () => ({
    ok: true,
    async json() {
      return {
        modelVersion: TARGET_MODEL_VERSION,
        schemaVersion: SUPPORTED_SCHEMA_VERSION,
        generatedAt: "2026-09-22T00:00:00Z",
        validationStatus: "PRODUCTION",
        data: { date: "2026-09-22" }
      };
    }
  }));
  const snapshot = await adapter.getCurrentSnapshot();
  assert.equal(snapshot.date, "2026-09-22");
});

test("Production Adapter 源码不引用 src/mock", async () => {
  const source = await readFile(new URL("../src/data/adapters.js", import.meta.url), "utf8");
  const productionFactory = source.slice(source.indexOf("export function createProductionCycleDataAdapter"));
  assert.equal(productionFactory.includes("../mock/"), false);
});

test("Production API 失败不 fallback 到 Mock", async () => {
  const adapter = createProductionCycleDataAdapter(async () => ({
    ok: false,
    async json() {
      throw new Error("should not read body");
    }
  }));
  await assert.rejects(() => adapter.getBacktestResults(), /Data unavailable/);
});
