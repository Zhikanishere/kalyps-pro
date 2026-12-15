import test from "node:test";
import assert from "node:assert/strict";
import { demoQuickScanService } from "../src/services/quickScanService.js";

test("demo scan returns no fabricated evidence or provider observations", async () => {
  const result = await demoQuickScanService.scan("So11111111111111111111111111111111111111112");

  assert.equal(result.demo, true);
  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.categories.every((category) => category.status === "NOT_CONNECTED" || category.status === "INSUFFICIENT_DATA"), true);
  assert.deepEqual(result.evidence, []);
  assert.deepEqual(result.conflicts, []);
});

test("demo scan cancels pending work when its signal is aborted", async () => {
  const controller = new AbortController();
  const scan = demoQuickScanService.scan("So11111111111111111111111111111111111111112", controller.signal);

  controller.abort();

  await assert.rejects(scan, { name: "AbortError" });
});
