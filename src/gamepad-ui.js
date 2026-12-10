(() => {
  const Core = globalThis.RigcraftGamepadDiagnostics;
  if (!Core) return;

  function installDiagnosticsPanel() {
    const tabs = document.querySelector(".builder-tabs");
    const performancePanel = document.querySelector("#performance-panel");
    if (!tabs || !performancePanel || document.querySelector("#gamepad-tab")) return;
    const tab = document.createElement("button");
    tab.className = "builder-tab";
    tab.id = "gamepad-tab";
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", "false");
    tab.setAttribute("aria-controls", "gamepad-panel");
    tab.tabIndex = -1;
    tab.dataset.i18n = "gamepadTab";
    tab.textContent = "Gamepad Diagnostics";
    tabs.append(tab);

    const panel = document.createElement("section");
    panel.className = "gamepad-panel";
    panel.id = "gamepad-panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "gamepad-tab");
    panel.tabIndex = 0;
    panel.hidden = true;
    panel.innerHTML = `
      <header class="gamepad-heading"><div><div class="section-kicker" data-i18n="gamepadKicker">CONTROLLER LAB</div><h3 data-i18n="gamepadTitle">Gamepad diagnostics</h3><p data-i18n="gamepadIntro">Check live inputs, measure stick behavior, and preview page-only software correction.</p></div><span class="gamepad-status is-waiting" data-ref="connectionStatus" role="status" aria-live="polite">Waiting for a controller</span></header>
      <div class="gamepad-connection-card"><div class="gamepad-connection-main"><label for="gamepad-select" data-i18n="selectController">Connected controllers</label><select id="gamepad-select" data-ref="controllerSelect" class="gamepad-select" disabled><option value="" data-i18n="noController">No controller detected</option></select><span data-ref="controllerCount" class="gamepad-muted" data-i18n="controllerCountZero">0 controllers</span></div><div class="gamepad-identity"><strong data-ref="identity" data-i18n="unknownController">No controller selected</strong><span data-ref="profile" data-i18n="controllerProfileWaiting">Profile and mapping appear when connected</span><span data-ref="capabilities" data-i18n="noControllerCapabilities">No input capabilities detected</span></div><div class="gamepad-connection-extra"><label for="gamepad-connection-type" data-i18n="connectionTypeLabel">Connection type</label><select data-ref="connectionType" id="gamepad-connection-type" class="gamepad-select"><option value="unknown" data-i18n="connectionUnknown">Unknown</option><option value="usb" data-i18n="connectionUsb">USB</option><option value="bluetooth" data-i18n="connectionBluetooth">Bluetooth</option></select><small data-ref="connectionNote" data-i18n="connectionTypeManual">Entered by you; the browser API does not expose it reliably.</small></div><p data-ref="connectHint" class="gamepad-connect-hint" data-i18n="gamepadPressButtonHint">Connect by USB or Bluetooth, then press a controller button if your browser asks.</p></div>
      <div class="gamepad-dashboard-grid">
        <section class="gamepad-card gamepad-visual-card" aria-labelledby="gamepad-visual-title"><div class="gamepad-card-heading"><div><h4 id="gamepad-visual-title" data-i18n="liveControllerInput">Live controller input</h4><p data-i18n="mappingHint">Standard mapping uses common button positions; other mappings show generic button numbers.</p></div></div>
          <div class="controller-visual" aria-label="Controller input visualization">
            <svg class="controller-shell" viewBox="0 0 620 360" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="controller-shell-fill" x1="0" y1="0" x2=".15" y2="1"><stop stop-color="#41463e"/><stop offset=".42" stop-color="#30352e"/><stop offset="1" stop-color="#242923"/></linearGradient>
                <linearGradient id="controller-edge-light" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c7f36b" stop-opacity=".36"/><stop offset=".55" stop-color="#c7f36b" stop-opacity=".08"/><stop offset="1" stop-color="#c7f36b" stop-opacity=".2"/></linearGradient>
              </defs>
              <path class="controller-shell-shadow" d="M128 45c-35 0-52 15-63 49L20 255c-10 34 8 61 34 67 25 6 42-11 60-38l37-56c15-20 45-31 81-31h166c36 0 66 11 81 31l37 56c18 27 35 44 60 38 26-6 44-33 34-67L555 94c-11-34-28-49-63-49h-61c-22 0-37 14-50 26-12 11-27 17-47 17h-88c-20 0-35-6-47-17-13-12-28-26-50-26z"/>
              <path class="controller-shell-body" d="M128 39c-35 0-52 15-63 49L20 249c-10 34 8 61 34 67 25 6 42-11 60-38l37-56c15-20 45-31 81-31h166c36 0 66 11 81 31l37 56c18 27 35 44 60 38 26-6 44-33 34-67L555 88c-11-34-28-49-63-49h-61c-22 0-37 14-50 26-12 11-27 17-47 17h-88c-20 0-35-6-47-17-13-12-28-26-50-26z"/>
              <path class="controller-shell-highlight" d="M126 45c-29 0-43 13-53 44L28 249c-8 27 6 51 28 56 18 4 33-11 49-35l39-57c18-25 51-37 89-37h166c38 0 71 12 89 37l39 57c16 24 31 39 49 35 22-5 36-29 28-56L547 89c-10-31-24-44-53-44h-62c-18 0-30 11-43 23-15 14-33 20-55 20h-88c-22 0-40-6-55-20-13-12-25-23-43-23z"/>
              <path class="controller-shell-detail" d="M117 69h51m284 0h51M74 112l-26 91m498-91 26 91M83 268c8 14 17 21 28 22m426-22c-8 14-17 21-28 22"/>
            </svg>
            <div class="controller-top-row"><span class="gamepad-control" data-button-index="4" data-i18n="lbButton" role="status">L1 / LB</span><span class="gamepad-control" data-button-index="5" data-i18n="rbButton" role="status">R1 / RB</span></div>
            <div class="controller-body">
              <div class="controller-side">
                <div class="gamepad-dpad" aria-label="D-pad"><span data-button-index="12" role="status">↑</span><span data-button-index="14" role="status">←</span><span data-button-index="15" role="status">→</span><span data-button-index="13" role="status">↓</span></div>
                <div class="gamepad-stick" data-ref="leftStick"><span class="stick-ring"><i class="deadzone-circle" data-ref="leftDeadzoneCircle"></i><i class="outerzone-circle" data-ref="leftOuterCircle"></i><i class="stick-knob" data-ref="leftKnob"></i></span></div>
              </div>
              <div class="controller-center"><span class="gamepad-control" data-button-index="8" data-i18n="selectButton" role="status">Select / Share</span><span class="touchpad-control" data-button-index="17" data-i18n="touchpadButton" role="status">Touchpad / Aux</span><span class="gamepad-control" data-button-index="9" data-i18n="startButton" role="status">Start / Options</span><span class="gamepad-control system-control" data-button-index="16" data-i18n="systemButton" role="status">System / Home</span></div>
              <div class="controller-side">
                <div class="gamepad-face-buttons"><span data-button-index="3" data-i18n="topFaceButton" role="status">Y</span><span data-button-index="2" data-i18n="leftFaceButton" role="status">X</span><span data-button-index="1" data-i18n="rightFaceButton" role="status">B</span><span data-button-index="0" data-i18n="bottomFaceButton" role="status">A</span></div>
                <div class="gamepad-stick" data-ref="rightStick"><span class="stick-ring"><i class="deadzone-circle" data-ref="rightDeadzoneCircle"></i><i class="outerzone-circle" data-ref="rightOuterCircle"></i><i class="stick-knob" data-ref="rightKnob"></i></span></div>
              </div>
            </div>
          </div>
          <div class="controller-telemetry" aria-label="Live controller telemetry">
            <div class="stick-readout"><strong data-i18n="leftStickLabel">Left stick</strong><span>X <b data-ref="leftX">0.000</b> · Y <b data-ref="leftY">0.000</b></span></div>
            <div class="stick-readout"><strong data-i18n="rightStickLabel">Right stick</strong><span>X <b data-ref="rightX">0.000</b> · Y <b data-ref="rightY">0.000</b></span></div>
            <div class="trigger-readout"><span data-i18n="leftTriggerLabel">L2 / LT trigger</span><div><span class="trigger-meter"><i data-ref="leftTriggerFill"></i></span><strong data-ref="leftTriggerValue">0%</strong></div></div>
            <div class="trigger-readout"><span data-i18n="rightTriggerLabel">R2 / RT trigger</span><div><span class="trigger-meter"><i data-ref="rightTriggerFill"></i></span><strong data-ref="rightTriggerValue">0%</strong></div></div>
          </div>
          <p class="gamepad-axis-readout" data-ref="axes" aria-live="polite" data-i18n="axesUnavailable">Axis readings appear when connected.</p><div class="gamepad-button-grid" aria-label="Button state monitor">
            <span data-button-index="0" data-i18n="faceBottom" role="status">Button 1 · bottom face</span><span data-button-index="1" data-i18n="faceRight" role="status">Button 2 · right face</span><span data-button-index="2" data-i18n="faceLeft" role="status">Button 3 · left face</span><span data-button-index="3" data-i18n="faceTop" role="status">Button 4 · top face</span><span data-button-index="4" data-i18n="buttonL1" role="status">Button 5 · L1 / LB</span><span data-button-index="5" data-i18n="buttonR1" role="status">Button 6 · R1 / RB</span><span data-button-index="6" data-i18n="buttonL2" role="status">Button 7 · L2 / LT</span><span data-button-index="7" data-i18n="buttonR2" role="status">Button 8 · R2 / RT</span><span data-button-index="8" data-i18n="buttonSelect" role="status">Button 9 · Select / Share</span><span data-button-index="9" data-i18n="buttonStart" role="status">Button 10 · Start / Options</span><span data-button-index="10" data-i18n="buttonL3" role="status">Button 11 · L3</span><span data-button-index="11" data-i18n="buttonR3" role="status">Button 12 · R3</span><span data-button-index="12" data-i18n="dpadUp" role="status">Button 13 · D-pad up</span><span data-button-index="13" data-i18n="dpadDown" role="status">Button 14 · D-pad down</span><span data-button-index="14" data-i18n="dpadLeft" role="status">Button 15 · D-pad left</span><span data-button-index="15" data-i18n="dpadRight" role="status">Button 16 · D-pad right</span><span data-button-index="16" data-i18n="buttonSystem" role="status">Button 17 · system</span><span data-button-index="17" data-i18n="buttonAux" role="status">Button 18 · auxiliary / touchpad</span></div>
        </section>
        <section class="gamepad-card gamepad-analysis-card" aria-labelledby="gamepad-analysis-title"><div class="gamepad-card-heading"><div><h4 id="gamepad-analysis-title" data-i18n="stickAnalysis">Stick analysis</h4><p data-i18n="analysisHint">Sampling runs locally while this tab is open.</p></div></div><canvas class="gamepad-chart" data-ref="chart" role="img" aria-label="Recent neutral stick input plot"></canvas>
          <div class="gamepad-metric-table"><div class="metric-table-head"><span data-i18n="metricLabel">Metric</span><span data-i18n="leftStickLabel">Left stick</span><span data-i18n="rightStickLabel">Right stick</span></div><div><span data-i18n="driftRange">Drift · current / avg / max</span><strong data-ref="leftDrift">—</strong><strong data-ref="rightDrift">—</strong></div><div><span data-i18n="driftSeverity">Severity</span><strong data-ref="leftSeverity">—</strong><strong data-ref="rightSeverity">—</strong></div><div><span data-i18n="jitter">Jitter (σ · peak-to-peak)</span><strong data-ref="leftJitter">—</strong><strong data-ref="rightJitter">—</strong></div><div><span data-i18n="returnToCenter">Return to center</span><strong data-ref="leftReturn">—</strong><strong data-ref="rightReturn">—</strong></div><div><span data-i18n="circularity">Circularity · coverage</span><strong data-ref="leftCircularity">—</strong><strong data-ref="rightCircularity">—</strong></div></div>
          <div class="gamepad-thresholds"><label><span data-i18n="warningThreshold">Attention threshold</span><span><input data-ref="warningThreshold" type="range" min="1" max="30" value="8"><output data-ref="warningOutput">8%</output></span></label><label><span data-i18n="issueThreshold">Issue threshold</span><span><input data-ref="issueThreshold" type="range" min="5" max="50" value="18"><output data-ref="issueOutput">18%</output></span></label></div><div class="gamepad-test-actions"><button class="gamepad-action-button" data-ref="centerTest" type="button" data-i18n="runCenterTest">Measure neutral center · 5 sec</button><button class="gamepad-action-button" data-ref="circularTest" type="button" data-i18n="runCircularTest">Run 360° circularity test · 8 sec</button></div><p class="gamepad-test-progress" data-ref="testProgress" role="status" aria-live="polite" data-i18n="noTestsRun">No tests run. Release both sticks before center measurement.</p></section>
      </div>
      <section class="gamepad-card gamepad-calibration-card" aria-labelledby="calibration-title"><div class="gamepad-card-heading"><div><h4 id="calibration-title" data-i18n="softwareCalibration">Software calibration preview</h4><p data-i18n="softwareCalibrationHint">Values below are transformed only inside this website; the standard browser API cannot write to controller hardware.</p></div><label class="gamepad-toggle"><input data-ref="correctionEnabled" type="checkbox"><span data-i18n="enableCorrection">Enable page-only correction</span></label></div><div class="gamepad-deadzone-legend"><span data-i18n="physicalDeadzoneLegend">Physical deadzone · not exposed</span><span data-i18n="measuredNoiseLegend">Measured neutral noise · sampled</span><span data-i18n="softwareDeadzoneLegend">Software deadzone · rings on sticks</span></div><div class="gamepad-calibration-grid"><div class="gamepad-calibration-control"><label for="inner-deadzone" data-i18n="innerDeadzone">Inner software deadzone</label><input id="inner-deadzone" data-ref="innerDeadzone" type="range" min="0" max="40" value="8"><output data-ref="innerValue">8%</output></div><div class="gamepad-calibration-control"><label for="outer-deadzone" data-i18n="outerDeadzone">Outer saturation point</label><input id="outer-deadzone" data-ref="outerDeadzone" type="range" min="60" max="100" value="100"><output data-ref="outerValue">100%</output></div><div class="gamepad-calibration-control"><label for="input-smoothing" data-i18n="inputSmoothing">Input smoothing</label><input id="input-smoothing" data-ref="smoothing" type="range" min="0" max="80" value="0"><output data-ref="smoothingValue">0%</output></div></div><div class="gamepad-correction-results"><div><span data-i18n="leftStickLabel">Left stick</span><strong data-ref="leftCorrected" data-i18n="correctionDisabled">Correction disabled</strong></div><div><span data-i18n="rightStickLabel">Right stick</span><strong data-ref="rightCorrected" data-i18n="correctionDisabled">Correction disabled</strong></div><p data-ref="correctionState" data-i18n="correctionPreviewOnly">Correction preview only · output stays on this page.</p></div><button class="gamepad-action-button secondary-action" data-ref="applyOffset" type="button" disabled data-i18n="applyMeasuredOffset">Use measured neutral as software offset</button><p class="gamepad-caveat" data-i18n="physicalDeadzoneNote">Physical controller deadzone and firmware calibration are not exposed or changed. Measured neutral noise, software deadzone, and offset compensation are separate.</p></section>
      <section class="gamepad-card gamepad-report-card" aria-labelledby="report-title"><div class="gamepad-card-heading"><div><h4 id="report-title" data-i18n="diagnosticReport">Diagnostic report</h4><p data-i18n="reportDisclaimer">Assessments are software-based estimates, not definitive hardware certifications.</p></div><span data-ref="reportSummary" class="gamepad-muted" data-i18n="reportNotGenerated">Not generated</span></div><div class="gamepad-report-actions"><button class="gamepad-action-button" data-ref="generateReport" type="button" data-i18n="generateReport">Generate report</button><button class="gamepad-action-button secondary-action" data-ref="exportJson" type="button" data-i18n="exportJson">Export JSON</button><button class="gamepad-action-button secondary-action" data-ref="exportPdf" type="button" data-i18n="savePdf">Print / Save as PDF</button></div><pre class="gamepad-report-output" data-ref="reportOutput" hidden></pre></section>`;
    panel.querySelectorAll("[data-button-index]").forEach((node) => node.setAttribute("role", "img"));
    panel.querySelector('[data-ref="axes"]').removeAttribute("aria-live");
    performancePanel.after(panel);
  }

  class GamepadDiagnosticsUI {
    constructor(container, translate = (key) => key) {
      this.container = container;
      this.translate = translate;
      this.selectedIndex = null;
      this.snapshot = null;
      this.samples = { left: [], right: [] };
      this.chartPoints = { left: [], right: [] };
      this.neutralCapture = null;
      this.circularCapture = null;
      this.centerMetrics = { left: null, right: null };
      this.circularMetrics = { left: null, right: null };
      this.returnTrials = { left: [], right: [] };
      this.returnState = { left: null, right: null };
      this.calibration = { left: { offsetX: 0, offsetY: 0 }, right: { offsetX: 0, offsetY: 0 } };
      this.corrected = { left: null, right: null };
      this.buttonsSeen = new Set();
      this.triggerMax = [0, 0];
      this.startedAt = null;
      this.lastPaint = 0;
      this.bound = [];
      this.refs = Object.fromEntries([...container.querySelectorAll("[data-ref]")].map((node) => [node.dataset.ref, node]));
      this.bindControls();
      this.updateCorrectionSettings();
      this.manager = new Core.GamepadManager({ onFrame: (pads) => this.onFrame(pads), onConnection: (type, pad) => this.onConnection(type, pad) });
      this.supported = this.manager.supported && (globalThis.isSecureContext || ["localhost", "127.0.0.1", "::1"].includes(globalThis.location?.hostname));
      if (!this.supported) {
        this.setStatus(this.manager.supported ? "secureContextRequired" : "gamepadUnsupported", "warning");
        this.refs.connectHint.textContent = this.t(this.manager.supported ? "secureContextHint" : "gamepadUnsupportedHint");
        this.manager.stop();
      } else {
        this.setStatus("waitingForController", "waiting");
        this.refs.connectHint.textContent = this.t("gamepadPressButtonHint");
        this.manager.start();
      }
      this.bindResize();
    }

    t(key, vars = {}) {
      return this.translate(key).replace(/\{(\w+)\}/g, (_match, name) => String(vars[name] ?? ""));
    }

    listen(node, type, handler) {
      node?.addEventListener(type, handler);
      this.bound.push(() => node?.removeEventListener(type, handler));
    }

    bindControls() {
      this.listen(this.refs.controllerSelect, "change", () => { this.selectedIndex = Number(this.refs.controllerSelect.value); this.resetDeviceHistory(); this.refreshCurrent(); });
      this.listen(this.refs.connectionType, "change", () => this.updateConnectionType());
      this.listen(this.refs.centerTest, "click", () => this.startCenterTest());
      this.listen(this.refs.circularTest, "click", () => this.startCircularTest());
      this.listen(this.refs.applyOffset, "click", () => this.applyMeasuredOffset());
      this.listen(this.refs.correctionEnabled, "change", () => this.updateCorrected());
      this.listen(this.refs.innerDeadzone, "input", () => this.updateCorrectionSettings());
      this.listen(this.refs.outerDeadzone, "input", () => this.updateCorrectionSettings());
      this.listen(this.refs.smoothing, "input", () => this.updateCorrectionSettings());
      this.listen(this.refs.warningThreshold, "input", () => { this.refs.warningOutput.textContent = `${this.refs.warningThreshold.value}%`; this.refreshMetrics(); });
      this.listen(this.refs.issueThreshold, "input", () => { this.refs.issueOutput.textContent = `${this.refs.issueThreshold.value}%`; this.refreshMetrics(); });
      this.listen(this.refs.generateReport, "click", () => this.generateReport());
      this.listen(this.refs.exportJson, "click", () => this.exportJson());
      this.listen(this.refs.exportPdf, "click", () => globalThis.print?.());
      this.listen(globalThis, "pagehide", () => this.destroy());
    }

    bindResize() {
      if (!globalThis.ResizeObserver) return;
      this.resizeObserver = new ResizeObserver(() => this.drawChart());
      this.resizeObserver.observe(this.refs.chart);
    }

    setLanguage(translate = this.translate) {
      this.translate = translate;
      if (!this.supported) {
        this.setStatus(this.manager.supported ? "secureContextRequired" : "gamepadUnsupported", "warning");
        this.refs.connectHint.textContent = this.t(this.manager.supported ? "secureContextHint" : "gamepadUnsupportedHint");
      } else {
        this.setStatus(this.snapshot ? "controllerConnected" : "waitingForController", this.snapshot ? "connected" : "waiting");
        this.refs.connectHint.textContent = this.t(this.snapshot ? "gamepadConnectedHint" : "gamepadPressButtonHint");
      }
      this.refreshCurrent();
      this.refreshMetrics();
      this.updateConnectionType();
    }

    setStatus(key, state = "waiting") {
      this.refs.connectionStatus.textContent = this.t(key);
      this.refs.connectionStatus.className = `gamepad-status is-${state}`;
      this.refs.connectionStatus.setAttribute("data-state", state);
    }

    onConnection(type, pad) {
      if (type === "connected") {
        this.setStatus("controllerConnected", "connected");
        this.refs.connectHint.textContent = this.t("gamepadConnectedHint");
      } else {
        this.setStatus("controllerDisconnected", "warning");
        this.refs.connectHint.textContent = this.t("gamepadPressButtonHint");
        if (this.selectedIndex === pad?.index) {
          this.snapshot = null;
          clearTimeout(this.captureTimer);
          this.neutralCapture = null;
          this.circularCapture = null;
          this.resetDeviceHistory();
          this.refs.centerTest.disabled = false;
          this.refs.circularTest.disabled = false;
        }
      }
    }

    onFrame(pads) {
      const previousSelection = this.selectedIndex;
      const selectedPresent = pads.some((pad) => pad.index === this.selectedIndex);
      if (!selectedPresent && pads.length) this.selectedIndex = pads[0].index;
      if (this.selectedIndex !== previousSelection) this.resetDeviceHistory();
      this.renderControllerOptions(pads);
      const selected = pads.find((pad) => pad.index === this.selectedIndex);
      if (!selected) {
        this.snapshot = null;
        if (!pads.length) this.setStatus("waitingForController", "waiting");
        this.renderDisconnected();
        return;
      }
      this.snapshot = selected;
      this.setStatus("controllerConnected", "connected");
      this.refs.profile.textContent = `${Core.classifyController(selected).label} · ${selected.mapping === "standard" ? this.t("standardMapping") : this.t("nonstandardMapping")}`;
      this.refs.identity.textContent = selected.id || this.t("unknownController");
      this.refs.capabilities.textContent = this.t("capabilitiesSummary", { axes: selected.axes.length, buttons: selected.buttons.length, haptics: selected.vibrationActuator || selected.hapticActuators ? this.t("hapticsAvailable") : this.t("hapticsUnavailable") });
      this.updateControllerLabels(selected);
      this.refs.controllerSelect.disabled = pads.length < 2;
      this.sampleAndRender(selected);
    }

    renderControllerOptions(pads) {
      const value = String(this.selectedIndex ?? "");
      if (this.lastOptionSignature === pads.map((pad) => `${pad.index}:${pad.id}`).join("|")) return;
      this.lastOptionSignature = pads.map((pad) => `${pad.index}:${pad.id}`).join("|");
      const fragment = document.createDocumentFragment();
      for (const pad of pads) {
        const option = document.createElement("option");
        option.value = String(pad.index);
        option.textContent = `${pad.index + 1}: ${pad.id || this.t("unknownController")}`;
        fragment.append(option);
      }
      this.refs.controllerSelect.replaceChildren(fragment);
      if (value) this.refs.controllerSelect.value = value;
      this.refs.controllerSelect.disabled = pads.length < 2;
      this.refs.controllerCount.textContent = this.t("controllerCount", { count: pads.length });
    }

    resetDeviceHistory() {
      this.samples = { left: [], right: [] };
      this.chartPoints = { left: [], right: [] };
      this.centerMetrics = { left: null, right: null };
      this.circularMetrics = { left: null, right: null };
      this.returnTrials = { left: [], right: [] };
      this.returnState = { left: null, right: null };
      this.buttonsSeen.clear();
      this.triggerMax = [0, 0];
      this.startedAt = null;
      this.lastStick = null;
      this.neutralCapture = null;
      this.circularCapture = null;
      this.refs.centerTest.disabled = false;
      this.refs.circularTest.disabled = false;
      clearTimeout(this.captureTimer);
      this.captureTimer = null;
      this.refs.testProgress.textContent = this.t("noTestsRun");
      this.refreshMetrics();
    }

    refreshCurrent() {
      if (this.snapshot) {
        this.refs.profile.textContent = `${Core.classifyController(this.snapshot).label} · ${this.snapshot.mapping === "standard" ? this.t("standardMapping") : this.t("nonstandardMapping")}`;
        this.refs.identity.textContent = this.snapshot.id || this.t("unknownController");
        this.sampleAndRender(this.snapshot, false);
      } else this.renderDisconnected();
    }

    renderDisconnected() {
      for (const side of ["left", "right"]) this.setStickPosition(side, 0, 0, false);
      this.refs.axes.textContent = this.t("axesUnavailable");
      this.refs.capabilities.textContent = this.t("noControllerCapabilities");
      for (const button of this.container.querySelectorAll("[data-button-index]")) { button.classList.remove("is-pressed"); button.hidden = false; }
      this.lastStick = null;
      this.refs.leftTriggerValue.textContent = "0%";
      this.refs.rightTriggerValue.textContent = "0%";
      this.refs.leftTriggerFill.style.transform = "scaleX(0)";
      this.refs.rightTriggerFill.style.transform = "scaleX(0)";
    }

    updateControllerLabels(snapshot) {
      const family = Core.classifyController(snapshot).family;
      const labels = snapshot.mapping !== "standard" ? { 0: "1", 1: "2", 2: "3", 3: "4" }
        : family === "playstation" ? { 0: "×", 1: "○", 2: "□", 3: "△" }
          : family === "xbox" ? { 0: "A", 1: "B", 2: "X", 3: "Y" }
            : { 0: "1", 1: "2", 2: "3", 3: "4" };
      for (const node of this.container.querySelectorAll(".gamepad-face-buttons [data-button-index]")) node.textContent = labels[node.dataset.buttonIndex] ?? "•";
      for (const node of this.container.querySelectorAll("[data-button-index]")) node.hidden = Number(node.dataset.buttonIndex) >= snapshot.buttons.length;
      this.container.dataset.mapping = snapshot.mapping;
    }

    sampleAndRender(snapshot, collect = true) {
      const now = performance.now();
      const sticks = { left: Core.getStick(snapshot, "left"), right: Core.getStick(snapshot, "right") };
      this.lastStick = sticks;
      if (collect) for (const side of ["left", "right"]) {
        this.chartPoints[side].push({ x: sticks[side].x, y: sticks[side].y });
        if (this.chartPoints[side].length > 160) this.chartPoints[side].shift();
      }
      this.setStickPosition("left", sticks.left.x, sticks.left.y, sticks.left.available);
      this.setStickPosition("right", sticks.right.x, sticks.right.y, sticks.right.available);
      this.refs.axes.textContent = this.t("axesReadout", { lx: sticks.left.x.toFixed(3), ly: sticks.left.y.toFixed(3), rx: sticks.right.x.toFixed(3), ry: sticks.right.y.toFixed(3) });
      if (collect) {
        for (const side of ["left", "right"]) this.collectStick(side, sticks[side], now);
        this.updateButtonStates(snapshot);
        if (now - (this.lastMetricsAt ?? 0) >= 200) { this.lastMetricsAt = now; this.refreshMetrics(); }
      }
      this.updateCorrected(sticks);
      if (now - this.lastPaint >= 80) {
        this.lastPaint = now;
        this.drawChart();
      }
    }

    setStickPosition(side, x, y, available) {
      const knob = this.refs[`${side}Knob`];
      const xValue = this.refs[`${side}X`];
      const yValue = this.refs[`${side}Y`];
      const safeX = Math.max(-1, Math.min(1, x));
      const safeY = Math.max(-1, Math.min(1, y));
      const travel = Math.max(0, (knob.parentElement.clientWidth - knob.offsetWidth) / 2);
      knob.style.transform = `translate(${safeX * travel}px, ${safeY * travel}px)`;
      knob.closest(".gamepad-stick").classList.toggle("is-unavailable", !available);
      xValue.textContent = safeX.toFixed(3);
      yValue.textContent = safeY.toFixed(3);
    }

    collectStick(side, point, now) {
      if (!point.available) return;
      const history = this.samples[side];
      const radial = Math.hypot(point.x, point.y);
      if (radial <= 0.25) {
        history.push({ x: point.x, y: point.y, time: now });
        if (history.length > 240) history.shift();
      }
      const previous = this.returnState[side];
      if (radial > 0.55) this.returnState[side] = { active: true, started: previous?.active ? previous.started : now };
      else if (previous?.active && radial <= 0.14) {
        this.returnTrials[side].push({ x: point.x, y: point.y, recoveryMs: now - previous.started });
        this.returnTrials[side] = this.returnTrials[side].slice(-20);
        this.returnState[side] = { active: false, started: 0 };
      }
      if (this.neutralCapture) {
        if (radial > 0.3) this.neutralCapture.moved = true;
        this.neutralCapture.samples[side].push({ x: point.x, y: point.y });
      }
      if (this.circularCapture) this.circularCapture.points[side].push({ x: point.x, y: point.y });
    }

    updateButtonStates(snapshot) {
      snapshot.buttons.forEach((button, index) => {
        const nodes = this.container.querySelectorAll(`[data-button-index="${index}"]`);
        nodes.forEach((node) => {
          node.classList.toggle("is-pressed", button.pressed || button.value > 0.05);
          node.setAttribute("aria-label", `${this.buttonLabel(index)}: ${button.pressed ? this.t("pressed") : this.t("released")} (${button.value.toFixed(2)})`);
        });
        if (button.pressed) { this.buttonsSeen.add(index); this.startedAt ??= performance.now(); }
      });
      const left = snapshot.buttons[6]?.value ?? 0;
      const right = snapshot.buttons[7]?.value ?? 0;
      this.triggerMax[0] = Math.max(this.triggerMax[0], left);
      this.triggerMax[1] = Math.max(this.triggerMax[1], right);
      this.refs.leftTriggerValue.textContent = `${Math.round(left * 100)}%`;
      this.refs.rightTriggerValue.textContent = `${Math.round(right * 100)}%`;
      this.refs.leftTriggerFill.style.transform = `scaleX(${left})`;
      this.refs.rightTriggerFill.style.transform = `scaleX(${right})`;
    }

    buttonLabel(index) {
      const profile = Core.classifyController(this.snapshot).family;
      const common = profile === "playstation" ? ["Cross", "Circle", "Square", "Triangle"]
        : profile === "xbox" ? ["A", "B", "X", "Y"] : ["Bottom", "Right", "Left", "Top"];
      const labels = [...common, "L1 / LB", "R1 / RB", "L2 / LT", "R2 / RT", "Select / Share", "Start / Options", "L3", "R3", "D-pad Up", "D-pad Down", "D-pad Left", "D-pad Right", "System / Home", "Auxiliary / Touchpad"];
      return labels[index] ?? this.t("buttonNumber", { number: index + 1 });
    }

    startCenterTest() {
      if (!this.snapshot) return this.showToast("connectBeforeTest");
      this.startedAt ??= performance.now();
      this.neutralCapture = { started: performance.now(), samples: { left: [], right: [] }, moved: false };
      this.circularCapture = null;
      this.refs.testProgress.textContent = this.t("releaseSticksForTest");
      this.refs.centerTest.disabled = true;
      this.waitForCapture("center", 5000);
    }

    startCircularTest() {
      if (!this.snapshot) return this.showToast("connectBeforeTest");
      this.startedAt ??= performance.now();
      this.circularCapture = { started: performance.now(), points: { left: [], right: [] } };
      this.neutralCapture = null;
      this.refs.testProgress.textContent = this.t("rotateSticksForTest");
      this.refs.circularTest.disabled = true;
      this.waitForCapture("circular", 8000);
    }

    waitForCapture(type, duration) {
      const start = performance.now();
      const check = () => {
        const elapsed = performance.now() - start;
        if (elapsed < duration) {
          this.refs.testProgress.textContent = this.t(type === "center" ? "captureCountdown" : "captureCountdownCircular", { seconds: Math.ceil((duration - elapsed) / 1000) });
          this.captureTimer = setTimeout(check, 200);
          return;
        }
        if (type === "center") {
          const capture = this.neutralCapture;
          if (capture) for (const side of ["left", "right"]) this.centerMetrics[side] = Core.calculateStickMetrics(capture.samples[side], this.readThresholds());
          this.neutralCapture = null;
          this.refs.centerTest.disabled = false;
          this.refs.testProgress.textContent = this.t(capture?.moved ? "centerTestMoved" : "centerTestComplete", { left: this.centerMetrics.left?.sampleCount ?? 0, right: this.centerMetrics.right?.sampleCount ?? 0 });
        } else {
          const capture = this.circularCapture;
          if (capture) for (const side of ["left", "right"]) this.circularMetrics[side] = Core.analyzeCircularity(capture.points[side]);
          this.circularCapture = null;
          this.refs.circularTest.disabled = false;
          this.refs.testProgress.textContent = this.t("circularTestComplete");
        }
        this.refreshMetrics();
      };
      check();
    }

    readThresholds() { return { warningRadius: Number(this.refs.warningThreshold.value) / 100, issueRadius: Number(this.refs.issueThreshold.value) / 100 }; }

    refreshMetrics() {
      const warning = this.readThresholds().warningRadius;
      for (const side of ["left", "right"]) {
        const metrics = this.centerMetrics[side] ?? Core.calculateStickMetrics(this.samples[side], this.readThresholds());
        const current = this.lastStick?.[side];
        const currentRadius = current ? Math.hypot(current.x, current.y) : null;
        const currentDirection = current ? (Math.atan2(current.y, current.x) * 180 / Math.PI + 360) % 360 : null;
        this.refs[`${side}Drift`].textContent = current ? `${(currentRadius * 100).toFixed(1)} / ${metrics ? (metrics.averageDrift * 100).toFixed(1) : "—"} / ${metrics ? (metrics.maxDrift * 100).toFixed(1) : "—"}% · ${Math.round(currentDirection)}°` : "—";
        const severityKey = !metrics ? "insufficientSamples" : metrics.severity === "potential-hardware-issue" ? "potentialHardwareIssue" : metrics.severity === "needs-attention" ? "needsAttention" : "withinConfiguredThreshold";
        this.refs[`${side}Severity`].textContent = this.t(severityKey);
        this.refs[`${side}Jitter`].textContent = metrics ? `${(metrics.standardDeviation * 100).toFixed(2)}% σ · ${(metrics.peakToPeak * 100).toFixed(2)}% p-p` : "—";
        this.refs[`${side}Drift`].classList.toggle("is-warning", Boolean(metrics && metrics.averageDrift >= warning));
        const circularity = this.circularMetrics[side];
        this.refs[`${side}Circularity`].textContent = circularity?.complete
          ? `${(circularity.circularityError * 100).toFixed(1)}% · ${Math.round(circularity.sectorCoverage * 100)}% coverage`
          : circularity ? this.t("circularNeedsMoreSamples") : "—";
        const returns = Core.analyzeReturnToCenter(this.returnTrials[side]);
        this.refs[`${side}Return`].textContent = returns ? `${returns.withinThreshold}/${returns.trialCount} ${this.t("withinCenter")}` : "—";
      }
      const measured = this.centerMetrics.left || this.centerMetrics.right;
      this.refs.applyOffset.disabled = !measured;
    }

    applyMeasuredOffset() {
      for (const side of ["left", "right"]) {
        const average = this.centerMetrics[side]?.average;
        if (average) this.calibration[side] = { offsetX: average.x, offsetY: average.y };
      }
      this.refs.correctionEnabled.checked = true;
      this.refs.correctionState.textContent = this.t("offsetCompensationEnabled");
      this.updateCorrected();
    }

    updateCorrectionSettings() {
      const outerMinimum = Math.min(99, Number(this.refs.innerDeadzone.value) + 1);
      this.refs.outerDeadzone.min = String(outerMinimum);
      if (Number(this.refs.outerDeadzone.value) < outerMinimum) this.refs.outerDeadzone.value = String(outerMinimum);
      this.refs.innerValue.textContent = `${this.refs.innerDeadzone.value}%`;
      this.refs.outerValue.textContent = `${this.refs.outerDeadzone.value}%`;
      this.refs.smoothingValue.textContent = `${this.refs.smoothing.value}%`;
      this.updateCorrected();
    }

    updateCorrected(sticks = this.snapshot ? { left: Core.getStick(this.snapshot, "left"), right: Core.getStick(this.snapshot, "right") } : null) {
      if (!sticks) return;
      const enabled = this.refs.correctionEnabled.checked;
      const options = {
        innerDeadzone: Number(this.refs.innerDeadzone.value) / 100,
        outerDeadzone: Number(this.refs.outerDeadzone.value) / 100,
        smoothing: Number(this.refs.smoothing.value) / 100,
      };
      const innerSize = `${Number(this.refs.innerDeadzone.value) * 0.76}px`;
      const outerSize = `${Number(this.refs.outerDeadzone.value) * 0.76}px`;
      for (const side of ["left", "right"]) {
        const raw = sticks[side];
        const setting = enabled ? { ...options, ...this.calibration[side] } : { innerDeadzone: 0, outerDeadzone: 1 };
        const corrected = Core.correctStick(raw, setting, this.corrected[side]);
        this.corrected[side] = { x: corrected.x, y: corrected.y };
        this.refs[`${side}Corrected`].textContent = enabled ? `X ${corrected.x.toFixed(3)} · Y ${corrected.y.toFixed(3)}` : this.t("correctionDisabled");
        this.refs[`${side}DeadzoneCircle`].style.width = innerSize;
        this.refs[`${side}DeadzoneCircle`].style.height = innerSize;
        this.refs[`${side}OuterCircle`].style.width = outerSize;
        this.refs[`${side}OuterCircle`].style.height = outerSize;
      }
      this.refs.correctionState.textContent = enabled ? this.t("softwareCorrectionActive") : this.t("correctionPreviewOnly");
    }

    drawChart() {
      const canvas = this.refs.chart;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = Math.min(2, globalThis.devicePixelRatio || 1);
      const width = Math.round(rect.width * ratio);
      const height = Math.round(rect.height * ratio);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const context = canvas.getContext("2d");
      if (!context) return;
      context.clearRect(0, 0, width, height);
      const styles = getComputedStyle(this.container);
      const muted = styles.getPropertyValue("--muted").trim() || "#92958b";
      const accent = styles.getPropertyValue("--accent").trim() || "#c7f36b";
      context.strokeStyle = muted;
      context.globalAlpha = 0.3;
      context.lineWidth = ratio;
      context.beginPath();
      context.moveTo(0, height / 2); context.lineTo(width, height / 2); context.moveTo(width / 2, 0); context.lineTo(width / 2, height); context.stroke();
      context.globalAlpha = 1;
      for (const [index, side] of ["left", "right"].entries()) {
        const points = this.chartPoints[side];
        if (points.length < 2) continue;
        context.strokeStyle = side === "left" ? accent : "#8ab8ff";
        context.lineWidth = 1.5 * ratio;
        context.beginPath();
        points.forEach((point, pointIndex) => {
          const x = width / 2 + point.x * width * 0.45;
          const y = height / 2 + point.y * height * 0.45;
          if (!pointIndex) context.moveTo(x, y); else context.lineTo(x, y);
        });
        context.stroke();
      }
      context.globalAlpha = 1;
    }

    updateConnectionType() {
      this.refs.connectionNote.textContent = this.t("connectionTypeManual");
    }

    generateReport() {
      const now = performance.now();
      const sticks = {};
      for (const side of ["left", "right"]) {
        const metrics = this.centerMetrics[side] ?? Core.calculateStickMetrics(this.samples[side], this.readThresholds());
        sticks[side] = {
          assessment: this.assessStick(metrics, this.circularMetrics[side]),
          drift: metrics,
          circularity: this.circularMetrics[side],
          returnToCenter: Core.analyzeReturnToCenter(this.returnTrials[side]),
          softwareOffset: this.calibration[side],
        };
      }
      const report = {
        generatedAt: new Date().toISOString(),
        controller: this.snapshot ? { id: this.snapshot.id, index: this.snapshot.index, mapping: this.snapshot.mapping, familyHint: Core.classifyController(this.snapshot), axes: this.snapshot.axes.length, buttons: this.snapshot.buttons.length, hapticActuators: this.snapshot.hapticActuators, vibrationActuator: this.snapshot.vibrationActuator, connectionType: this.refs.connectionType.value || "unknown" } : null,
        testDurationSeconds: this.startedAt ? Math.max(0, (now - this.startedAt) / 1000) : 0,
        sticks,
        deadzone: { softwareInner: Number(this.refs.innerDeadzone.value) / 100, softwareOuter: Number(this.refs.outerDeadzone.value) / 100, controllerPhysicalDeadzone: "Not exposed by the standard Gamepad API", measuredNeutralNoise: { left: this.centerMetrics.left?.standardDeviation ?? null, right: this.centerMetrics.right?.standardDeviation ?? null } },
        buttons: { pressedDuringSession: [...this.buttonsSeen].sort((a, b) => a - b), totalDetected: this.snapshot?.buttons.length ?? 0, unpressedIndices: this.snapshot ? this.snapshot.buttons.map((_button, index) => index).filter((index) => !this.buttonsSeen.has(index)) : [] },
        triggers: { leftMaximum: this.triggerMax[0], rightMaximum: this.triggerMax[1], analogPressureAvailable: Boolean(this.snapshot?.buttons[6] && this.snapshot?.buttons[7]) },
        overallAssessment: this.assessOverall(sticks),
        limitations: ["Software-based diagnostic estimate, not a hardware certification.", "The standard Gamepad API is read-only and does not change controller firmware, internal calibration, or physical hardware.", "USB versus Bluetooth is not exposed reliably by this API; connection type is user-entered.", "Software corrections affect values displayed and processed by this page only."],
      };
      this.latestReport = report;
      this.refs.reportSummary.textContent = this.t("reportReady", { assessment: report.overallAssessment });
      this.refs.reportOutput.hidden = false;
      this.refs.reportOutput.textContent = JSON.stringify(report, null, 2);
      return report;
    }

    assessStick(metrics, circular) {
      if (!metrics || metrics.sampleCount < 20) return this.t("insufficientData");
      if (metrics.severity === "potential-hardware-issue") return this.t("potentialHardwareIssue");
      if (metrics.severity === "needs-attention" || (circular?.complete && circular.sectorCoverage < 0.6)) return this.t("needsAttention");
      if (metrics.averageDrift < 0.02 && metrics.standardDeviation < 0.01) return this.t("excellent");
      return this.t("good");
    }

    assessOverall(sticks) {
      const values = Object.values(sticks).map(({ assessment }) => assessment);
      if (values.includes(this.t("potentialHardwareIssue"))) return this.t("potentialHardwareIssue");
      if (values.includes(this.t("needsAttention")) || values.includes(this.t("insufficientData"))) return this.t("needsAttention");
      if (values.every((value) => value === this.t("excellent"))) return this.t("excellent");
      return this.t("good");
    }

    exportJson() {
      const report = this.latestReport ?? this.generateReport();
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `rigcraft-gamepad-report-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    }

    showToast(key) {
      this.refs.testProgress.textContent = this.t(key);
    }

    destroy() {
      this.manager.stop();
      clearTimeout(this.captureTimer);
      this.resizeObserver?.disconnect();
      for (const unbind of this.bound) unbind();
    }
  }

  installDiagnosticsPanel();
  globalThis.RigcraftGamepadUI = GamepadDiagnosticsUI;
})();
