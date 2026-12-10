(() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;

  function readGamepad(gamepad) {
    if (!gamepad || !Number.isInteger(gamepad.index) || gamepad.index < 0) return null;
    const axes = Array.from(gamepad.axes ?? []).slice(0, 32).map((value) => clamp(finite(value), -1, 1));
    const buttons = Array.from(gamepad.buttons ?? []).slice(0, 64).map((button) => {
      const value = clamp(finite(typeof button === "number" ? button : button?.value), 0, 1);
      return { value, pressed: Boolean(button?.pressed) || value >= 0.5, touched: Boolean(button?.touched) };
    });
    return {
      id: typeof gamepad.id === "string" ? gamepad.id.slice(0, 256) : "Unknown controller",
      index: gamepad.index,
      connected: Boolean(gamepad.connected),
      mapping: gamepad.mapping === "standard" ? "standard" : "nonstandard",
      timestamp: Math.max(0, finite(gamepad.timestamp)),
      axes,
      buttons,
      vibrationActuator: Boolean(gamepad.vibrationActuator),
      hapticActuators: Array.isArray(gamepad.hapticActuators) ? gamepad.hapticActuators.length : 0,
    };
  }

  function classifyController(snapshot) {
    if (!snapshot) return { family: "unknown", confidence: "none", label: "Unknown controller" };
    const hint = `${snapshot.id} ${snapshot.mapping}`.toLowerCase();
    const family = /dualshock|dual sense|dualsense|054c|sony/.test(hint)
      ? "playstation"
      : /xbox|045e|microsoft/.test(hint) ? "xbox" : "generic";
    return {
      family,
      confidence: family === "generic" ? "generic" : "id-hint",
      label: family === "playstation" ? "PlayStation compatible layout"
        : family === "xbox" ? "Xbox compatible layout" : "Standard Gamepad API layout",
    };
  }

  function getStick(snapshot, side) {
    const offset = side === "right" ? 2 : 0;
    return {
      x: finite(snapshot?.axes?.[offset]),
      y: finite(snapshot?.axes?.[offset + 1]),
      available: (snapshot?.axes?.length ?? 0) > offset + 1,
    };
  }

  function calculateStickMetrics(samples, thresholds = {}) {
    const valid = Array.from(samples ?? []).filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y));
    if (!valid.length) return null;
    const warning = clamp(finite(thresholds.warningRadius, 0.08), 0.005, 0.5);
    const issue = clamp(finite(thresholds.issueRadius, 0.18), warning + 0.005, 0.75);
    const average = valid.reduce((sum, point) => ({ x: sum.x + point.x / valid.length, y: sum.y + point.y / valid.length }), { x: 0, y: 0 });
    const distances = valid.map(({ x, y }) => Math.hypot(x, y));
    const xVariance = valid.reduce((sum, point) => sum + (point.x - average.x) ** 2 / valid.length, 0);
    const yVariance = valid.reduce((sum, point) => sum + (point.y - average.y) ** 2 / valid.length, 0);
    const xValues = valid.map(({ x }) => x);
    const yValues = valid.map(({ y }) => y);
    const averageDrift = Math.hypot(average.x, average.y);
    const maxDrift = Math.max(...distances);
    return {
      sampleCount: valid.length,
      average,
      averageDrift,
      maxDrift,
      currentDrift: distances.at(-1),
      directionDegrees: (Math.atan2(average.y, average.x) * 180 / Math.PI + 360) % 360,
      standardDeviation: Math.sqrt(xVariance + yVariance),
      peakToPeak: Math.hypot(Math.max(...xValues) - Math.min(...xValues), Math.max(...yValues) - Math.min(...yValues)),
      severity: averageDrift >= issue ? "potential-hardware-issue" : averageDrift >= warning ? "needs-attention" : "within-configured-threshold",
      thresholds: { warning, issue },
    };
  }

  function analyzeCircularity(points, sectorCount = 16) {
    const valid = Array.from(points ?? []).filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y));
    const active = valid.map(({ x, y }) => ({ x, y, radius: Math.hypot(x, y) })).filter(({ radius }) => radius >= 0.2);
    if (active.length < 8) return { sampleCount: active.length, complete: false, reason: "insufficient-movement" };
    const radii = active.map(({ radius }) => radius);
    const sectors = new Set(active.map(({ x, y }) => Math.floor((((Math.atan2(y, x) + Math.PI) / (Math.PI * 2)) % 1) * sectorCount)));
    const angles = active.map(({ x, y }) => (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2)).sort((a, b) => a - b);
    let largestAngularGap = 0;
    for (let index = 0; index < angles.length; index += 1) {
      const next = index === angles.length - 1 ? angles[0] + Math.PI * 2 : angles[index + 1];
      largestAngularGap = Math.max(largestAngularGap, next - angles[index]);
    }
    const maxRadius = Math.max(...radii);
    const minRadius = Math.min(...radii);
    return {
      sampleCount: active.length,
      complete: true,
      minRadius,
      maxRadius,
      circularityError: maxRadius ? (maxRadius - minRadius) / maxRadius : 0,
      sectorCoverage: sectors.size / sectorCount,
      missingSectors: Math.max(0, sectorCount - sectors.size),
      largestAngularGapDegrees: largestAngularGap * 180 / Math.PI,
      directionConsistent: largestAngularGap < Math.PI,
    };
  }

  function analyzeReturnToCenter(trials, centerThreshold = 0.08) {
    const valid = Array.from(trials ?? []).filter((trial) => Number.isFinite(trial?.x) && Number.isFinite(trial?.y));
    if (!valid.length) return null;
    const errors = valid.map(({ x, y }) => Math.hypot(x, y));
    const averageError = errors.reduce((sum, value) => sum + value, 0) / errors.length;
    return {
      trialCount: valid.length,
      averageError,
      maxError: Math.max(...errors),
      withinThreshold: errors.filter((value) => value <= centerThreshold).length,
      consistent: errors.every((value) => value <= centerThreshold),
      centerThreshold,
      recoveryTimesMs: valid.map((trial) => Math.max(0, finite(trial.recoveryMs))),
    };
  }

  function correctStick(point, options = {}, previous = null) {
    const x = clamp(finite(point?.x) - clamp(finite(options.offsetX), -0.5, 0.5), -1, 1);
    const y = clamp(finite(point?.y) - clamp(finite(options.offsetY), -0.5, 0.5), -1, 1);
    const radius = Math.hypot(x, y);
    const inner = clamp(finite(options.innerDeadzone, 0.08), 0, 0.8);
    const outer = clamp(finite(options.outerDeadzone, 1), inner + 0.01, 1);
    const strength = radius <= inner ? 0 : clamp((radius - inner) / (outer - inner), 0, 1);
    let corrected = radius ? { x: x / radius * strength, y: y / radius * strength } : { x: 0, y: 0 };
    const smoothing = clamp(finite(options.smoothing, 0), 0, 0.9);
    if (previous && smoothing) corrected = {
      x: previous.x * smoothing + corrected.x * (1 - smoothing),
      y: previous.y * smoothing + corrected.y * (1 - smoothing),
    };
    return { x: clamp(corrected.x, -1, 1), y: clamp(corrected.y, -1, 1), raw: { x, y }, radialInput: radius };
  }

  class GamepadManager {
    constructor({ navigatorObject = globalThis.navigator, eventTarget = globalThis.window, documentObject = globalThis.document, requestFrame = globalThis.requestAnimationFrame, cancelFrame = globalThis.cancelAnimationFrame, onFrame = () => {}, onConnection = () => {} } = {}) {
      this.navigator = navigatorObject;
      this.eventTarget = eventTarget;
      this.documentObject = documentObject;
      this.requestFrame = typeof requestFrame === "function" ? requestFrame.bind(globalThis) : null;
      this.cancelFrame = typeof cancelFrame === "function" ? cancelFrame.bind(globalThis) : null;
      this.onFrame = onFrame;
      this.onConnection = onConnection;
      this.frameId = null;
      this.running = false;
      this.handleConnect = (event) => { this.onConnection("connected", readGamepad(event.gamepad)); if (this.poll().length) this.schedule(); };
      this.handleDisconnect = (event) => { this.onConnection("disconnected", readGamepad(event.gamepad)); if (this.poll().length) this.schedule(); else this.cancel(); };
      this.handleVisibility = () => {
        if (this.documentObject?.hidden) this.cancel();
        else this.schedule();
      };
      this.loop = () => { this.frameId = null; if (!this.running || this.documentObject?.hidden) return; if (this.poll().length) this.schedule(); };
    }

    get supported() { return Boolean(this.navigator && typeof this.navigator.getGamepads === "function"); }

    start() {
      if (this.running || !this.supported || !this.eventTarget?.addEventListener) return this.supported;
      this.running = true;
      this.eventTarget.addEventListener("gamepadconnected", this.handleConnect);
      this.eventTarget.addEventListener("gamepaddisconnected", this.handleDisconnect);
      this.documentObject?.addEventListener("visibilitychange", this.handleVisibility);
      if (this.poll().length) this.schedule();
      return true;
    }

    schedule() {
      if (this.running && this.frameId === null && typeof this.requestFrame === "function" && !this.documentObject?.hidden) {
        this.frameId = this.requestFrame(this.loop);
      }
    }

    cancel() {
      if (this.frameId !== null && typeof this.cancelFrame === "function") this.cancelFrame(this.frameId);
      this.frameId = null;
    }

    poll() {
      if (!this.supported) return [];
      let raw = [];
      try { raw = this.navigator.getGamepads() ?? []; } catch { raw = []; }
      const pads = Array.from(raw).map(readGamepad).filter((pad) => pad?.connected);
      this.onFrame(pads);
      return pads;
    }

    stop() {
      if (!this.running) return;
      this.running = false;
      this.cancel();
      this.eventTarget.removeEventListener("gamepadconnected", this.handleConnect);
      this.eventTarget.removeEventListener("gamepaddisconnected", this.handleDisconnect);
      this.documentObject?.removeEventListener("visibilitychange", this.handleVisibility);
    }
  }

  globalThis.RigcraftGamepadDiagnostics = Object.freeze({
    GamepadManager,
    readGamepad,
    classifyController,
    getStick,
    calculateStickMetrics,
    analyzeCircularity,
    analyzeReturnToCenter,
    correctStick,
  });
})();
