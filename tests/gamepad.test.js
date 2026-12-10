import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../src/gamepad-core.js", import.meta.url), "utf8");
const context = vm.createContext({});
new vm.Script(source).runInContext(context);
const Diagnostics = context.RigcraftGamepadDiagnostics;

function pad(overrides = {}) {
  return {
    id: "Wireless Controller", index: 0, connected: true, mapping: "standard",
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ value: 0, pressed: false })),
    timestamp: 1, ...overrides,
  };
}

test("Gamepad API values are bounded, finite, and safe to display", () => {
  const result = Diagnostics.readGamepad(pad({ id: "x".repeat(400), axes: [Number.NaN, 1.4, -1.5], buttons: [{ value: 3 }, { value: Number.NaN }] }));
  assert.equal(result.id.length, 256);
  assert.deepEqual(Array.from(result.axes), [0, 1, -1]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.buttons)), [{ value: 1, pressed: true, touched: false }, { value: 0, pressed: false, touched: false }]);
  assert.equal(Diagnostics.readGamepad(null), null);
});

test("center stability reports mean drift, direction, jitter, and configured severity", () => {
  const samples = Array.from({ length: 40 }, (_value, index) => ({ x: 0.1 + (index % 2 ? 0.005 : -0.005), y: 0.2 }));
  const result = Diagnostics.calculateStickMetrics(samples, { warningRadius: 0.1, issueRadius: 0.2 });
  assert.ok(Math.abs(result.average.x - 0.1) < 1e-10);
  assert.ok(Math.abs(result.averageDrift - Math.hypot(0.1, 0.2)) < 1e-10);
  assert.equal(result.maxDrift > result.averageDrift, true);
  assert.ok(Math.abs(result.directionDegrees - 63.4349488) < 0.001);
  assert.ok(result.standardDeviation > 0);
  assert.ok(result.peakToPeak > 0);
  assert.equal(result.severity, "potential-hardware-issue");
  assert.equal(Diagnostics.calculateStickMetrics([]), null);
});

test("circularity distinguishes a full sweep from incomplete directional coverage", () => {
  const circle = Array.from({ length: 160 }, (_value, index) => {
    const angle = index / 160 * Math.PI * 2;
    return { x: Math.cos(angle) * 0.7, y: Math.sin(angle) * 0.7 };
  });
  const result = Diagnostics.analyzeCircularity(circle);
  assert.equal(result.complete, true);
  assert.ok(result.circularityError < 0.02);
  assert.equal(result.sectorCoverage, 1);
  assert.equal(result.directionConsistent, true);
  const partial = Diagnostics.analyzeCircularity(circle.slice(0, 12));
  assert.ok(partial.sectorCoverage < 0.6);
  assert.equal(partial.directionConsistent, false);
  assert.equal(Diagnostics.analyzeCircularity(circle.slice(0, 7)).complete, false);
  assert.equal(Diagnostics.analyzeCircularity([]).reason, "insufficient-movement");
});

test("return-to-center and software correction calculations are deterministic", () => {
  const returns = Diagnostics.analyzeReturnToCenter([{ x: 0.02, y: 0.03, recoveryMs: 120 }, { x: 0.2, y: 0, recoveryMs: 210 }], 0.08);
  assert.equal(returns.withinThreshold, 1);
  assert.equal(returns.consistent, false);
  assert.deepEqual(Array.from(returns.recoveryTimesMs), [120, 210]);
  assert.equal(Diagnostics.correctStick({ x: 0.1, y: 0 }, { offsetX: 0.1, innerDeadzone: 0.1 }).x, 0);
  assert.ok(Math.abs(Diagnostics.correctStick({ x: 0.6, y: 0 }, { innerDeadzone: 0.2, outerDeadzone: 1 }).x - 0.5) < 1e-10);
  const smoothed = Diagnostics.correctStick({ x: 1, y: 0 }, { smoothing: 0.5 }, { x: 0, y: 0 });
  assert.equal(smoothed.x, 0.5);
});

test("GamepadManager handles connect, animation-frame polling, disconnect, and cleanup", () => {
  const listeners = new Map();
  const eventTarget = {
    addEventListener(type, handler) { listeners.set(type, handler); },
    removeEventListener(type) { listeners.delete(type); },
  };
  const documentListeners = new Map();
  const documentObject = {
    hidden: false,
    addEventListener(type, handler) { documentListeners.set(type, handler); },
    removeEventListener(type) { documentListeners.delete(type); },
  };
  let gamepads = [];
  let nextFrame = 0;
  let frameCallback;
  let canceledFrame = null;
  const frames = [];
  const connections = [];
  const manager = new Diagnostics.GamepadManager({
    navigatorObject: { getGamepads: () => gamepads }, eventTarget, documentObject,
    requestFrame(callback) { frameCallback = callback; return ++nextFrame; },
    cancelFrame(id) { canceledFrame = id; },
    onFrame: (snapshot) => frames.push(snapshot),
    onConnection: (type, snapshot) => connections.push([type, snapshot?.index]),
  });

  assert.equal(manager.start(), true);
  assert.equal(nextFrame, 0, "idle browsers do not spin an animation loop without a connected pad");
  gamepads = [pad()];
  listeners.get("gamepadconnected")({ gamepad: gamepads[0] });
  assert.equal(nextFrame, 1);
  assert.deepEqual(connections, [["connected", 0]]);
  frameCallback();
  assert.equal(nextFrame, 2);
  gamepads = [];
  listeners.get("gamepaddisconnected")({ gamepad: pad({ connected: false }) });
  assert.equal(canceledFrame, 2);
  assert.deepEqual(connections.at(-1), ["disconnected", 0]);
  manager.stop();
  assert.equal(listeners.size, 0);
  assert.equal(documentListeners.size, 0);
  assert.ok(frames.length >= 3);
});
