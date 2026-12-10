import test from "node:test";
import assert from "node:assert/strict";
import "../src/calculator.js";

const { checkCompatibility, estimateBottleneck, sumBuildPower } = globalThis.RigcraftCalculator;

const cpu = { score: 90, socket: "AM5", watts: 120 };
const gpu = { score: 90, watts: 300 };
const board = { socket: "AM5", memoryType: "DDR5" };
const memory = { memoryType: "DDR5" };

test("balanced components have no estimated bottleneck at 1440p", () => {
  assert.deepEqual(estimateBottleneck(cpu, gpu, "1440p"), { percentage: 0, limitingPart: null });
});

test("resolution changes the estimated CPU/GPU balance", () => {
  assert.equal(estimateBottleneck(cpu, gpu, "1080p").limitingPart, "cpu");
  assert.equal(estimateBottleneck(cpu, gpu, "4k").limitingPart, "gpu");
});

test("missing benchmark data produces no misleading estimate", () => {
  assert.deepEqual(estimateBottleneck(null, gpu), { percentage: null, limitingPart: null });
});

test("compatibility checks socket, memory type, and recommended power", () => {
  assert.deepEqual(checkCompatibility({ cpu, gpu, motherboard: board, memory, psu: { watts: 650 } }), []);
  assert.deepEqual(checkCompatibility({
    cpu: { ...cpu, socket: "LGA1700" }, gpu, motherboard: board,
    memory: { memoryType: "DDR4" }, psu: { watts: 500 },
  }), ["socket", "memory", "power"]);
});

test("compatibility checks motherboard fit and cooler radiator clearance", () => {
  const atxBoard = { ...board, formFactor: "ATX" };
  const compactCase = { formFactors: ["mATX", "Mini-ITX"], maxRadiatorMm: 240 };
  assert.deepEqual(checkCompatibility({
    cpu, gpu, motherboard: atxBoard, memory, case: compactCase, cooler: { radiatorMm: 360 },
  }), ["caseSize", "radiator"]);
  assert.deepEqual(checkCompatibility({
    cpu, gpu, motherboard: atxBoard, memory,
    case: { formFactors: ["ATX"], maxRadiatorMm: 360 }, cooler: { radiatorMm: 360 },
  }), []);
});

test("estimated system draw includes overhead for other components", () => {
  assert.equal(sumBuildPower({ cpu, gpu }), 520);
  assert.equal(sumBuildPower({ cpu }), 220);
  assert.equal(sumBuildPower({}), 0);
});
