(() => {
const faviconLink = document.querySelector('link[rel="icon"]');
if (faviconLink && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = 64;
  iconCanvas.height = 64;
  const iconContext = iconCanvas.getContext("2d");
  const iconTiles = [
    { x: -13, y: -13, opacity: 1 },
    { x: 13, y: -13, opacity: 0.56 },
    { x: -13, y: 13, opacity: 0.56 },
    { x: 13, y: 13, opacity: 1 },
  ];
  let lastIconFrame = 0;

  /**
   * Draws a frame for the animated favicon.
   */
  function drawFaviconFrame() {
    if (document.visibilityState === "visible") {
      const time = performance.now();
      if (time - lastIconFrame >= 120) {
        lastIconFrame = time;
        iconContext.clearRect(0, 0, 64, 64);
        const yaw = Math.sin(time * 0.00105) * 0.24;
        const pitch = Math.cos(time * 0.00078) * 0.11;
        const perspective = 150;
        const project = (x, y, z) => {
          const rotatedX = x * Math.cos(yaw) + z * Math.sin(yaw);
          const rotatedZ = -x * Math.sin(yaw) + z * Math.cos(yaw);
          const projectedY = y * Math.cos(pitch) - rotatedZ * Math.sin(pitch);
          const depth = y * Math.sin(pitch) + rotatedZ * Math.cos(pitch);
          const scale = perspective / (perspective - depth);
          return { x: 32 + rotatedX * scale, y: 32 + projectedY * scale };
        };
        const drawFace = (points, fill) => {
          iconContext.beginPath();
          iconContext.moveTo(points[0].x, points[0].y);
          points.slice(1).forEach(({ x, y }) => iconContext.lineTo(x, y));
          iconContext.closePath();
          iconContext.fillStyle = fill;
          iconContext.fill();
        };

        iconTiles.forEach((tile, index) => {
          const lift = Math.sin(time * 0.002 + index * 0.72) * 0.8;
          const half = 10.8;
          const corners = [
            [tile.x - half, tile.y - half], [tile.x + half, tile.y - half],
            [tile.x + half, tile.y + half], [tile.x - half, tile.y + half],
          ];
          const front = corners.map(([x, y]) => project(x, y + lift, 2));
          const back = corners.map(([x, y]) => project(x, y + lift, -2));
          iconContext.globalAlpha = tile.opacity;
          drawFace([front[1], front[2], back[2], back[1]], "#668833");
          drawFace([front[2], front[3], back[3], back[2]], "#789a3d");

          const faceGradient = iconContext.createLinearGradient(front[0].x, front[0].y, front[2].x, front[2].y);
          faceGradient.addColorStop(0, "#e4ff9d");
          faceGradient.addColorStop(0.52, "#c7f36b");
          faceGradient.addColorStop(1, "#82a93a");
          iconContext.shadowColor = "rgba(0,0,0,.45)";
          iconContext.shadowBlur = 3;
          iconContext.shadowOffsetY = 2;
          drawFace(front, faceGradient);
          iconContext.shadowColor = "transparent";
          iconContext.shadowBlur = 0;
          iconContext.shadowOffsetY = 0;
          iconContext.beginPath();
          iconContext.moveTo(front[0].x + 2, front[0].y + 1.5);
          iconContext.lineTo(front[1].x - 2, front[1].y + 1.5);
          iconContext.strokeStyle = "rgba(255,255,255,.56)";
          iconContext.lineWidth = 1.4;
          iconContext.lineCap = "round";
          iconContext.stroke();
        });
        iconContext.globalAlpha = 1;
        faviconLink.type = "image/png";
        faviconLink.href = iconCanvas.toDataURL("image/png");
      }
    }
    window.setTimeout(drawFaviconFrame, document.visibilityState === "visible" ? 120 : 800);
  }

  drawFaviconFrame();
}

const { categories, catalog, getPart } = globalThis.RigcraftCatalog;
const { checkCompatibility, estimateBottleneck, sumBuildPower } = globalThis.RigcraftCalculator;
const { messages, translate } = globalThis.RigcraftI18n;
const { estimateGamePerformance } = globalThis.RigcraftPerformance;

const root = document.documentElement;
const partsList = document.querySelector("#parts-list");
const selectedCountEl = document.querySelector("#selected-count");
const builderTabList = document.querySelector(".builder-tabs");
const builderTab = document.querySelector("#builder-tab");
const performanceTab = document.querySelector("#performance-tab");
const gamepadTab = document.querySelector("#gamepad-tab");
const builderTabPanel = document.querySelector("#builder-panel");
const performanceTabPanel = document.querySelector("#performance-panel");
const gamepadTabPanel = document.querySelector("#gamepad-panel");
const gamePerformanceList = document.querySelector("#game-performance-list");
const gameSearchInput = document.querySelector("#game-search");
const gameSearchStatus = document.querySelector("#game-search-status");
const gameGenreFilter = document.querySelector("#game-genre-filter");
const gameSortFilter = document.querySelector("#game-sort-filter");
const gameReleaseFilter = document.querySelector("#game-release-filter");
const resolutionSelect = document.querySelector("#resolution");
const performanceResolutionSelect = document.querySelector("#performance-resolution-select");
const bottleneckGauge = document.querySelector("#bottleneck-gauge");
const bottleneckValue = document.querySelector("#bottleneck-value");
const bottleneckStatus = document.querySelector("#bottleneck-status");
const bottleneckDescription = document.querySelector("#bottleneck-description");
const powerDrawEl = document.querySelector("#power-draw");
const memoryTotalEl = document.querySelector("#memory-total");
const compatibilityStatus = document.querySelector("#compatibility-status");
const compatibilityText = document.querySelector("#compatibility-text");
const compatibilityIcon = document.querySelector("#compatibility-icon");
const dialog = document.querySelector("#picker-dialog");
const pickerTitleEl = document.querySelector("#picker-title");
const closePickerBtn = document.querySelector("#close-picker");
const searchInput = document.querySelector("#part-search");
const pickerOptions = document.querySelector("#picker-options");
const pickerLoadMore = document.querySelector("#picker-load-more");
const memoryModuleControl = document.querySelector("#memory-module-control");
const memoryCountButtons = [...memoryModuleControl.querySelectorAll("[data-memory-count]")];
const assemblyStage = document.querySelector("#assembly-stage");
const assemblyCountEl = document.querySelector("#assembly-count");
const assemblyCategoryEl = document.querySelector("#assembly-category");
const assemblyPartNameEl = document.querySelector("#assembly-part-name");
const assemblyPartSpecEl = document.querySelector("#assembly-part-spec");
const assemblyStatusEl = document.querySelector("#assembly-status");
const assemblyInteriorEl = document.querySelector(".assembly-interior");
const assemblyNodes = [...document.querySelectorAll("[data-assembly-part]")];
const assemblyNodeMap = Object.fromEntries(assemblyNodes.map((node) => [node.dataset.assemblyPart, node]));
const storageLabelEl = assemblyNodeMap.storage?.querySelector("span") ?? null;
const psuPowerInlet = document.querySelector(".psu-ac-inlet");
const caseVolume = document.querySelector(".assembly-case-volume");
const brandLink = document.querySelector(".brand");
const themeToggleBtn = document.querySelector("#theme-toggle");
const resetBuildBtn = document.querySelector("#reset-build");
const toastEl = document.querySelector("#toast");
const languagePicker = document.querySelector("#language-picker");
const languageTrigger = document.querySelector("#language-trigger");
const languageCurrentEl = languageTrigger.querySelector(".language-current");
const languageMenu = document.querySelector("#language-menu");
const languageOptions = [...languageMenu.querySelectorAll(".language-option")];
const i18nElements = [...document.querySelectorAll("[data-i18n]")];
const metaDescriptionEl = document.querySelector('meta[name="description"]');
const socialDescriptionEls = [...document.querySelectorAll('meta[property="og:description"], meta[name="twitter:description"]')];
const socialTitleEls = [...document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')];
const canonicalEl = document.querySelector('link[rel="canonical"]');
const socialUrlEl = document.querySelector('meta[property="og:url"]');
const structuredDataEls = [...document.querySelectorAll('script[type="application/ld+json"]')];
const metaThemeColorEl = document.querySelector('meta[name="theme-color"]');
const categoryById = Object.fromEntries(categories.map((category) => [category.id, category]));
const searchTextCache = new WeakMap();
let highlightedPickerPartId = null;

let build = {};
let gamepadDiagnostics = null;
const preferenceStorage = globalThis.location.protocol === "file:" ? null : globalThis.localStorage;
let language = preferenceStorage?.getItem("rigcraft-language");
if (!messages[language]) language = "en";
gamepadDiagnostics = globalThis.RigcraftGamepadUI && gamepadTabPanel
  ? new globalThis.RigcraftGamepadUI(gamepadTabPanel, (key) => translate(language, key))
  : null;
let activeCategory = null;
let lastInstalledCategory = null;
let toastTimer;
let activeInstallation = null;
let motherboardMounted = false;
const installedParts = new Set();
let memoryModuleCount = 2;
let pickerVisibleLimit = 100;
let psuPowerConnected = false;
let psuPowerAnimating = false;
let powerOnAnimating = false;
let systemPowered = false;
let cancelPowerInlet = null;
let cancelPowerOn = null;
let pickerRenderFrame = null;
let languageMenuCloseTimer = null;
let performanceAvailable = false;
let activeBuilderTab = "builder";
let latestGameEstimates = [];

const storedTheme = preferenceStorage?.getItem("rigcraft-theme");
root.dataset.theme = storedTheme === "light" ? "light" : "dark";

/**
 * Returns an object mapping each category ID to the selected part.
 */
function getSelectedParts() {
  return Object.fromEntries(categories.map(({ id }) => [id, getPart(id, build[id])]));
}

// Catalog values are inserted into picker markup and must be escaped.
const htmlEscapes = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};

/**
 * Escapes HTML special characters in a string.
 * @param {string} value - The string to escape.
 * @returns {string} Escaped string safe for HTML insertion.
 */
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => htmlEscapes[character]);
}

// A roving tabindex keeps the listbox to one keyboard tab stop.
/**
 * Sets focus to a language option by index.
 * @param {number} index - Index of the language option to focus.
 */
function focusLanguageOption(index) {
  languageOptions.forEach((option, optionIndex) => {
    option.tabIndex = optionIndex === index ? 0 : -1;
  });
  languageOptions[index].focus();
}

/**
 * Opens the language selection menu.
 * @param {boolean} [focusSelected=false] - Whether to focus the currently selected language.
 * @param {boolean} [focusLast=false] - Whether to focus the last language option.
 */
function openLanguageMenu(focusSelected = false, focusLast = false) {
  clearTimeout(languageMenuCloseTimer);
  languageMenuCloseTimer = null;
  languageMenu.hidden = false;
  languageMenu.classList.remove("is-closing");
  languageMenu.classList.add("is-open");
  languageTrigger.setAttribute("aria-expanded", "true");
  if (focusSelected) {
    const selectedIndex = languageOptions.findIndex(({ dataset }) => dataset.language === language);
    focusLanguageOption(focusLast ? languageOptions.length - 1 : selectedIndex);
  }
}

// Keep the menu rendered until its 3D exit animation finishes.
/**
 * Closes the language selection menu.
 * @param {boolean} [restoreFocus=false] - Whether to restore focus to the trigger.
 */
function closeLanguageMenu(restoreFocus = false) {
  if (languageMenu.hidden) {
    if (restoreFocus) languageTrigger.focus();
    return;
  }
  languageTrigger.setAttribute("aria-expanded", "false");
  languageMenu.classList.remove("is-open");
  languageMenu.classList.add("is-closing");
  if (restoreFocus) languageTrigger.focus();
  // Fallback for environments where CSS animations are disabled entirely.
  clearTimeout(languageMenuCloseTimer);
  languageMenuCloseTimer = setTimeout(() => {
    if (!languageMenu.classList.contains("is-closing")) return;
    languageMenu.hidden = true;
    languageMenu.classList.remove("is-closing");
  }, 300);
}

/**
 * Changes the UI language.
 * @param {string} nextLanguage - Language code to switch to.
 */
function setLanguage(nextLanguage) {
  if (!messages[nextLanguage]) return;
  language = nextLanguage;
  preferenceStorage?.setItem("rigcraft-language", language);
  render();
  closeLanguageMenu(true);
}

const categoryIconMarkup = {
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10" y="10" width="4" height="4" rx=".5"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
  gpu: '<path d="M3 7h14l4 4v6H3z"/><circle cx="9" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M5 19v2m2-2v2m-2-5h1"/>',
  memory: '<rect x="5" y="4" width="5" height="15" rx="1"/><rect x="14" y="4" width="5" height="15" rx="1"/><path d="M6.5 7h2m-2 3h2m-2 3h2m7-6h2m-2 3h2m-2 3h2M6 20v1m2-1v1m7-1v1m2-1v1"/>',
  storage: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 9h4m-4 2h7"/><circle cx="15.5" cy="15.5" r=".7"/>',
  motherboard: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="8" y="7" width="7" height="7" rx="1"/><path d="M17 7h2m-2 3h2m-2 3h2M5 17h2m-2 2h2m8-1h4"/>',
  psu: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="10" cy="12" r="3.5"/><path d="M10 8.5v2m3 1.5h-2m-1 3.5v-2m-3-1.5h2m7-3h2m-2 6h2"/>',
  cooler: '<rect x="4" y="4" width="16" height="12" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M12 6.5v2m3.5 1.5h-2m-1.5 3.5v-2m-3.5-1.5h2M7 18v3m5-3v3m5-3v3"/>',
};

const categoryIconSvg = Object.fromEntries(
  Object.entries(categoryIconMarkup).map(([id, paths]) => [
    id,
    `<svg class="category-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`,
  ]),
);

function renderCategoryIcon(iconId) {
  return categoryIconSvg[iconId] ?? "";
}

function getPartSearchText(part) {
  let text = searchTextCache.get(part);
  if (text === undefined) {
    text = `${part.name} ${part.spec}`.toLocaleLowerCase();
    searchTextCache.set(part, text);
  }
  return text;
}

function updateThemeUi() {
  const isDark = root.dataset.theme === "dark";
  themeToggleBtn.setAttribute("aria-label", translate(language, isDark ? "switchToLightMode" : "switchToDarkMode"));
  metaThemeColorEl?.setAttribute("content", isDark ? "#10120f" : "#e6e9e2");
}

function getPartSpec(category, part) {
  if (!part) return "";
  if (category !== "memory") return part.spec;
  const details = /^DDR[345]-/.test(part.spec)
    ? part.spec
    : part.spec.split("·").slice(1).join(" · ").trim();
  const capacityPerModule = Number((part.capacity / memoryModuleCount).toFixed(2));
  return `${memoryModuleCount} × ${capacityPerModule} GB · ${details}`;
}


function hasLighting(part) {
  return Boolean(part && /\b(?:ARGB|RGB|LED)\b/i.test(`${part.name} ${part.spec}`));
}

function renderParts(parts = getSelectedParts()) {
  let selectedCount = 0;
  partsList.innerHTML = categories.map(({ id, icon, labelKey }) => {
    const part = parts[id];
    if (part) selectedCount += 1;
    const partLabel = translate(language, labelKey);
    const partTitle = part?.name ?? translate(language, "choosePart");
    return `<button class="part-row" type="button" data-category="${id}">
      <span class="part-icon" aria-hidden="true">${renderCategoryIcon(icon)}</span>
      <span><span class="part-label">${escapeHtml(partLabel)}</span><span class="part-name">${escapeHtml(partTitle)}</span></span>
      <span class="part-spec">${escapeHtml(getPartSpec(id, part))}</span>
      <span class="part-chevron" aria-hidden="true">›</span>
    </button>`;
  }).join("");

  selectedCountEl.textContent = `${selectedCount} / ${categories.length}`;
}

function renderEstimate(parts) {
  const result = estimateBottleneck(parts.cpu, parts.gpu, resolutionSelect.value);

  if (result.percentage === null) {
    bottleneckValue.textContent = "—";
    bottleneckGauge.style.setProperty("--progress", "0%");
    bottleneckGauge.setAttribute("aria-label", translate(language, "missingParts"));
    bottleneckStatus.textContent = translate(language, "missingParts");
    bottleneckStatus.className = "status-pill";
    bottleneckDescription.textContent = "";
    return;
  }

  bottleneckValue.textContent = String(result.percentage);
  bottleneckGauge.style.setProperty("--progress", `${result.percentage}%`);
  bottleneckGauge.setAttribute("aria-label", `${translate(language, "bottleneckTitle")}: ${result.percentage}%`);

  let statusKey;
  let descriptionKey;
  let levelClass = "";
  if (result.percentage <= 10) {
    statusKey = "balanced";
    descriptionKey = "smallDescription";
  } else if (result.percentage <= 25) {
    statusKey = result.limitingPart === "cpu" ? "cpuBottleneck" : "gpuBottleneck";
    descriptionKey = result.limitingPart === "cpu" ? "cpuLimitedDescription" : "gpuLimitedDescription";
    levelClass = "warning";
  } else {
    statusKey = result.percentage <= 40 ? "moderateBottleneck" : "highBottleneck";
    descriptionKey = result.percentage <= 40 ? "moderateDescription" : "highDescription";
    levelClass = "danger";
  }
  bottleneckStatus.textContent = translate(language, statusKey);
  bottleneckStatus.className = `status-pill ${levelClass}`.trim();
  bottleneckDescription.textContent = translate(language, descriptionKey);
}

function setBuilderTab(tabName, focusTab = false) {
  if (tabName === "performance" && performanceTab.disabled) return;
  const tabs = { builder: builderTab, performance: performanceTab, gamepad: gamepadTab };
  const panels = { builder: builderTabPanel, performance: performanceTabPanel, gamepad: gamepadTabPanel };
  // Optional tabs (currently the gamepad diagnostics tab) may be absent.
  if (!tabs[tabName] || !panels[tabName]) tabName = "builder";
  activeBuilderTab = tabName;
  for (const [name, tab] of Object.entries(tabs)) {
    if (!tab) continue;
    const active = name === tabName;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (panels[name]) panels[name].hidden = !active;
  }
  if (focusTab) tabs[tabName]?.focus();
}

function renderGamePerformance(parts) {
  const complete = categories.every(({ id }) => Boolean(parts[id]));
  const becameAvailable = complete && !performanceAvailable;
  performanceAvailable = complete;
  performanceTab.disabled = !complete;
  if (!complete) {
    if (activeBuilderTab === "performance") setBuilderTab("builder");
    latestGameEstimates = [];
    gamePerformanceList.replaceChildren();
    gameSearchStatus.textContent = "";
    return;
  }
  if (becameAvailable && activeBuilderTab === "builder") setBuilderTab("performance");
  performanceResolutionSelect.value = resolutionSelect.value;
  latestGameEstimates = estimateGamePerformance(parts.cpu, parts.gpu, resolutionSelect.value);
  renderGameCards();
}

function renderGameCards() {
  const genres = [...new Set(latestGameEstimates.map(({ genre }) => genre))].sort((a, b) => a.localeCompare(b));
  const selectedGenre = gameGenreFilter.value;
  gameGenreFilter.innerHTML = `<option value="">${escapeHtml(translate(language, "allGenres"))}</option>${genres.map((genre) => `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`).join("")}`;
  gameGenreFilter.value = genres.includes(selectedGenre) ? selectedGenre : "";
  const query = gameSearchInput.value.trim().toLocaleLowerCase();
  const releaseFilter = gameReleaseFilter.value;
  const today = new Date().toISOString().slice(0, 10);
  const releaseBucket = (game) => {
    if (!game.releaseDate) return "unknown";
    if (game.releaseDate > today) return "upcoming";
    const year = Number(game.releaseDate.slice(0, 4));
    if (year < 2024) return "before-2024";
    return String(year);
  };
  const filteredGames = latestGameEstimates.filter((game) => {
    const matchesQuery = `${game.name} ${game.genre} ${game.platform ?? ""} ${game.statusLabel ?? ""} ${game.releaseDate ?? ""}`.toLocaleLowerCase().includes(query);
    return matchesQuery && (!gameGenreFilter.value || game.genre === gameGenreFilter.value)
      && (releaseFilter === "all" || releaseBucket(game) === releaseFilter);
  });
  const dateSort = (a, b, direction) => {
    if (!a.releaseDate) return b.releaseDate ? 1 : 0;
    if (!b.releaseDate) return -1;
    return direction * a.releaseDate.localeCompare(b.releaseDate);
  };
  const sorters = {
    "name-asc": (a, b) => a.name.localeCompare(b.name),
    "name-desc": (a, b) => b.name.localeCompare(a.name),
    "fps-desc": (a, b) => a.fps == null ? 1 : b.fps == null ? -1 : b.fps - a.fps,
    "fps-asc": (a, b) => a.fps == null ? 1 : b.fps == null ? -1 : a.fps - b.fps,
    "release-desc": (a, b) => dateSort(a, b, -1),
    "release-asc": (a, b) => dateSort(a, b, 1),
  };
  filteredGames.sort(sorters[gameSortFilter.value] ?? (() => 0));
  const countText = translate(language, "gameResultsCount")
    .replace("{shown}", String(filteredGames.length)).replace("{total}", String(latestGameEstimates.length));
  gameSearchStatus.textContent = filteredGames.length ? countText : translate(language, "noGameResults");
  gamePerformanceList.innerHTML = filteredGames.map((game) => `<article class="game-performance-card">
    <div class="game-performance-meta">
      <span class="game-art game-icon-${game.color}" aria-hidden="true">${game.art ? `<img src="${escapeHtml(game.art)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ""}<span class="game-art-fallback">${escapeHtml(game.icon)}</span></span>
      <div class="game-title-group"><h4 class="game-name">${escapeHtml(game.name)}</h4><span class="game-genre">${escapeHtml(game.genre)}</span>${game.statusLabel ? `<span class="game-release-status">${escapeHtml(game.statusLabel)}</span>` : ""}</div>
      <strong class="game-fps">${game.fpsAvailable === false ? `<span class="game-status">${translate(language, "pcFpsUnavailable")}</span>` : `${game.fps} <span>FPS at ${game.resolutionLabel}</span>`}</strong>
    </div>
    ${game.fpsAvailable === false ? `<p class="game-performance-status">${translate(language, "gamePerformanceStatus")}</p>` : `<progress class="game-fps-progress" value="${game.progress}" max="${game.progressMaximum}" aria-label="${escapeHtml(game.name)} estimated ${game.fps} FPS at ${game.resolutionLabel}"></progress>`}
  </article>`).join("");
  gamePerformanceList.querySelectorAll(".game-art img").forEach((image) => {
    image.addEventListener("load", () => image.parentElement.classList.add("has-art"), { once: true });
    image.addEventListener("error", () => { image.hidden = true; }, { once: true });
    if (image.complete) {
      if (image.naturalWidth) image.parentElement.classList.add("has-art");
      else image.hidden = true;
    }
  });
}

function renderSummary(parts) {
  const hasSelectedPart = categories.some(({ id }) => Boolean(parts[id]));
  const memoryCapacity = parts.memory?.capacity ?? 0;
  powerDrawEl.textContent = `${sumBuildPower(parts)} W`;
  memoryTotalEl.textContent = `${memoryCapacity} GB`;

  const issues = checkCompatibility(parts);
  compatibilityStatus.classList.toggle("invalid", issues.length > 0);
  compatibilityStatus.classList.toggle("empty", !hasSelectedPart);
  compatibilityIcon.textContent = issues.length ? "!" : hasSelectedPart ? "✓" : "—";
  const issueKeys = {
    socket: "compatibilitySocket",
    memory: "compatibilityMemory",
    power: "compatibilityPower",
  };
  compatibilityText.textContent = !hasSelectedPart
    ? translate(language, "emptyBuildStatus")
    : issues.length
      ? issues.map((issue) => translate(language, issueKeys[issue])).join(" ")
      : translate(language, "compatible");
}

// Animation durations are short, but never depend on event delivery alone:
// extensions and reduced-motion overrides can suppress animation events.
const animationFallbacks = {
  arrival: 1000,
  seat: 1400,
  powerConnection: 1600,
  boot: 1800,
};

/**
 * Runs a callback after the named CSS animation ends, with a timeout fallback.
 * @returns {() => void} Cancels the pending callback and listener.
 */
function afterAnimation(target, animationName, callback, fallbackMs) {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    target.removeEventListener("animationend", handle);
    clearTimeout(timer);
    callback();
  };
  const handle = (event) => {
    if (event.target !== target || event.animationName !== animationName) return;
    finish();
  };
  target.addEventListener("animationend", handle);
  const timer = setTimeout(finish, fallbackMs);
  return () => {
    if (finished) return;
    finished = true;
    target.removeEventListener("animationend", handle);
    clearTimeout(timer);
  };
}

function powerDown() {
  cancelPowerOn?.();
  cancelPowerOn = null;
  powerOnAnimating = false;
  systemPowered = false;
  assemblyStage.classList.remove("powering-on", "system-powered");
}

function resetPowerConnection() {
  powerDown();
  cancelPowerInlet?.();
  cancelPowerInlet = null;
  psuPowerConnected = false;
  psuPowerAnimating = false;
  assemblyStage.classList.remove("power-supply-installed", "power-connected");
}

function startPsuPowerConnection() {
  if (psuPowerConnected || psuPowerAnimating) return;
  psuPowerAnimating = true;
  const finish = () => {
    cancelPowerInlet = null;
    psuPowerAnimating = false;
    psuPowerConnected = true;
    assemblyStage.classList.add("power-connected");
    assemblyStatusEl.textContent = translate(language, "powerConnected");
    maybePowerOn();
  };
  assemblyStage.classList.add("power-supply-installed");
  assemblyStatusEl.textContent = translate(language, "powerConnecting");
  cancelPowerInlet = psuPowerInlet
    ? afterAnimation(psuPowerInlet, "psu-power-connect", finish, animationFallbacks.powerConnection)
    : (finish(), null);
}

function maybePowerOn() {
  // Boot only after installation, power connection, and compatibility checks succeed.
  if (psuPowerAnimating || !psuPowerConnected || powerOnAnimating || systemPowered) return;
  if (!categories.every(({ id }) => installedParts.has(id))) return;
  if (checkCompatibility(getSelectedParts()).length) {
    assemblyStatusEl.textContent = translate(language, "systemPowerBlocked");
    return;
  }

  powerOnAnimating = true;
  const finish = () => {
    cancelPowerOn = null;
    powerOnAnimating = false;
    systemPowered = true;
    assemblyStage.classList.remove("powering-on");
    assemblyStage.classList.add("system-powered");
    assemblyStatusEl.textContent = translate(language, "systemPoweredOn");
  };
  assemblyStage.classList.add("powering-on");
  cancelPowerOn = caseVolume
    ? afterAnimation(caseVolume, "system-boot-sequence", finish, animationFallbacks.boot)
    : (finish(), null);
}

function cancelInstallation() {
  if (!activeInstallation) return;
  const { node, cancel } = activeInstallation;
  cancel?.();
  node.classList.remove("flying-in", "installing");
  activeInstallation = null;
}

function animateInstallation(node) {
  // Mark a part installed only after both its arrival and seating animations complete.
  cancelInstallation();
  const state = { node, cancel: null };
  activeInstallation = state;

  const finish = () => {
    if (activeInstallation !== state) return;
    state.cancel = null;
    node.classList.remove("installing");
    const category = node.dataset.assemblyPart;
    installedParts.add(category);
    if (category === "motherboard") motherboardMounted = true;
    const part = getPart(category, build[category]);
    if (category === lastInstalledCategory && part) {
      assemblyStatusEl.textContent = translate(language, "assemblyStatus")
        .replace("{part}", part.name);
    }
    activeInstallation = null;
    renderAssembly(getSelectedParts());
    if (category === "psu") startPsuPowerConnection();
    maybePowerOn();
    if (dialog.open && activeCategory) renderPickerOptions();
  };

  const seat = () => {
    if (activeInstallation !== state) return;
    node.classList.remove("flying-in");
    void node.offsetWidth;
    node.classList.add("installing");
    state.cancel = afterAnimation(node, "component-seat", finish, animationFallbacks.seat);
  };

  state.cancel = afterAnimation(node, "component-arrival", seat, animationFallbacks.arrival);
}

function renderAssembly(parts, categoryToAnimate = null) {
  assemblyCountEl.textContent = `${installedParts.size} / ${categories.length}`;

  const selectedCategory = lastInstalledCategory ? categoryById[lastInstalledCategory] : null;
  const selectedPart = lastInstalledCategory ? parts[lastInstalledCategory] : null;
  assemblyCategoryEl.textContent = selectedCategory
    ? translate(language, selectedCategory.labelKey)
    : translate(language, "assemblyDefaultLabel");
  assemblyPartNameEl.textContent = selectedPart
    ? selectedPart.name
    : translate(language, "assemblyDefaultPart");
  assemblyPartSpecEl.textContent = selectedPart
    ? getPartSpec(lastInstalledCategory, selectedPart)
    : translate(language, "assemblyHint");
  const isInstalling = categoryToAnimate === lastInstalledCategory
    || activeInstallation?.node.dataset.assemblyPart === lastInstalledCategory;
  assemblyStatusEl.textContent = selectedPart
    ? translate(language, systemPowered
      ? "systemPoweredOn"
      : psuPowerAnimating
        ? "powerConnecting"
        : isInstalling ? "assemblyInstalling" : "assemblyStatus").replace("{part}", selectedPart.name)
    : "";

  assemblyNodes.forEach((node) => {
    const category = node.dataset.assemblyPart;
    const nodeInstalling = node === activeInstallation?.node || category === categoryToAnimate;
    node.classList.toggle("installed", installedParts.has(category));
    node.classList.toggle("has-led", hasLighting(parts[category]));
    node.classList.toggle("not-installed", !installedParts.has(category) && !nodeInstalling);
  });
  const memoryNode = assemblyNodeMap.memory;
  if (memoryNode) memoryNode.dataset.moduleCount = String(memoryModuleCount);
  const coolerNode = assemblyNodeMap.cooler;
  coolerNode?.classList.toggle("air-cooling", Boolean(parts.cooler && !parts.cooler.radiatorMm));
  coolerNode?.classList.toggle("water-cooling", Boolean(parts.cooler?.radiatorMm));
  const storageNode = assemblyNodeMap.storage;
  const isNvmeStorage = Boolean(parts.storage?.spec.includes("NVMe"));
  storageNode?.classList.toggle("nvme-storage", isNvmeStorage);
  if (storageLabelEl) {
    storageLabelEl.textContent = isNvmeStorage
      ? "M.2"
      : parts.storage?.spec.includes("HDD") ? "HDD" : "SSD";
  }

  assemblyInteriorEl.classList.toggle("cable-main", motherboardMounted && installedParts.has("psu"));
  assemblyInteriorEl.classList.toggle("cable-cpu", motherboardMounted && installedParts.has("psu") && installedParts.has("cpu"));
  assemblyInteriorEl.classList.toggle("cable-gpu", motherboardMounted && installedParts.has("psu") && installedParts.has("gpu"));
  assemblyInteriorEl.classList.toggle(
    "cable-storage",
    motherboardMounted && installedParts.has("psu") && installedParts.has("storage") && Boolean(parts.storage?.spec.includes("SATA")),
  );
  assemblyInteriorEl.classList.toggle("cable-cooler", motherboardMounted && installedParts.has("cooler"));
  assemblyStage.classList.toggle("system-powered", systemPowered);

  if (categoryToAnimate) {
    const node = assemblyNodeMap[categoryToAnimate];
    if (node) {
      node.classList.remove("not-installed");
      animateInstallation(node);
    }
  }
}

function updatePageUrls() {
  const pageUrl = new URL("./", globalThis.location.href).href;
  canonicalEl?.setAttribute("href", pageUrl);
  socialUrlEl?.setAttribute("content", pageUrl);
  for (const element of structuredDataEls) {
    try {
      const data = JSON.parse(element.textContent);
      if (data["@type"] === "WebApplication") {
        data.url = pageUrl;
        data.mainEntityOfPage = pageUrl;
        data.name = translate(language, "pageTitle");
        data.description = translate(language, "pageDescription");
      }
      if (data["@type"] === "FAQPage") {
        data.mainEntity = [1, 2, 3, 4].map((index) => ({
          "@type": "Question",
          name: translate(language, `faq${index}Question`),
          acceptedAnswer: {
            "@type": "Answer",
            text: translate(language, `faq${index}Answer`),
          },
        }));
      }
      element.textContent = JSON.stringify(data);
    } catch {
      // Keep the original structured data if parsing fails.
    }
  }
}

function render(categoryToAnimate = null) {
  root.lang = language;
  document.title = translate(language, "pageTitle");
  const pageDescription = translate(language, "pageDescription");
  metaDescriptionEl?.setAttribute("content", pageDescription);
  for (const meta of socialDescriptionEls) meta.setAttribute("content", pageDescription);
  for (const meta of socialTitleEls) meta.setAttribute("content", translate(language, "pageTitle"));
  updatePageUrls();
  i18nElements.forEach((element) => {
    element.textContent = translate(language, element.dataset.i18n);
  });
  gamepadDiagnostics?.setLanguage((key) => translate(language, key));
  const selectedLanguage = languageOptions.find(({ dataset }) => dataset.language === language);
  languageCurrentEl.textContent = selectedLanguage.textContent;
  languageTrigger.setAttribute("aria-label", `${translate(language, "languageLabel")}: ${selectedLanguage.textContent}`);
  languageMenu.setAttribute("aria-label", translate(language, "languageLabel"));
  languageOptions.forEach((option) => {
    const selected = option.dataset.language === language;
    option.setAttribute("aria-selected", String(selected));
    option.tabIndex = selected ? 0 : -1;
  });
  brandLink.setAttribute("aria-label", translate(language, "homeLabel"));
  closePickerBtn.setAttribute("aria-label", translate(language, "closePicker"));
  updateThemeUi();
  searchInput.placeholder = translate(language, "searchPlaceholder");
  searchInput.setAttribute("aria-label", translate(language, "searchPlaceholder"));
  gameSearchInput.placeholder = translate(language, "gameSearchPlaceholder");
  if (dialog.open && activeCategory) {
    pickerTitleEl.textContent = translate(language, categoryById[activeCategory].labelKey);
  }
  const parts = getSelectedParts();
  renderParts(parts);
  renderAssembly(parts, categoryToAnimate);
  renderEstimate(parts);
  renderSummary(parts);
  renderGamePerformance(parts);
  if (dialog.open && activeCategory) renderPickerOptions();
}

function renderPickerOptions() {
  if (!activeCategory) return;
  const isLocked = Boolean(activeInstallation || psuPowerAnimating || powerOnAnimating);
  memoryModuleControl.hidden = activeCategory !== "memory";
  memoryCountButtons.forEach((button) => {
    const selected = Number(button.dataset.memoryCount) === memoryModuleCount;
    button.setAttribute("aria-pressed", String(selected));
    button.disabled = isLocked;
    button.classList.toggle("selected", selected);
  });
  const query = searchInput.value.trim().toLocaleLowerCase();
  const categoryParts = catalog[activeCategory];
  const options = query
    ? categoryParts.filter((part) => getPartSearchText(part).includes(query))
    : categoryParts;

  if (!options.length) {
    pickerOptions.innerHTML = `<p class="empty-search">${escapeHtml(translate(language, "noSearchResults"))}</p>`;
    pickerLoadMore.hidden = true;
    highlightedPickerPartId = null;
    searchInput.removeAttribute("aria-activedescendant");
    searchInput.setAttribute("aria-expanded", "false");
    return;
  }
  if (!options.some((part) => part.id === highlightedPickerPartId)) {
    highlightedPickerPartId = null;
    searchInput.removeAttribute("aria-activedescendant");
  }
  const selectedId = build[activeCategory];
  const categoryIcon = renderCategoryIcon(categoryById[activeCategory].icon);
  const disabledAttr = isLocked ? " disabled" : "";
  const visibleOptions = options.slice(0, pickerVisibleLimit);
  if (!visibleOptions.some((part) => part.id === highlightedPickerPartId)) {
    highlightedPickerPartId = null;
    searchInput.removeAttribute("aria-activedescendant");
  }
  pickerLoadMore.hidden = visibleOptions.length >= options.length;
  pickerLoadMore.textContent = translate(language, "showMoreParts")
    .replace("{shown}", String(visibleOptions.length)).replace("{total}", String(options.length));
  pickerOptions.innerHTML = visibleOptions.map((part) => `<button class="picker-option ${part.id === selectedId ? "selected" : ""}${part.id === highlightedPickerPartId ? " keyboard-active" : ""}" id="picker-option-${escapeHtml(part.id)}" role="option" aria-selected="${part.id === selectedId}" type="button" data-part-id="${escapeHtml(part.id)}"${disabledAttr}>
    <span class="option-icon" aria-hidden="true">${categoryIcon}</span>
    <span><span class="option-name">${escapeHtml(part.name)}</span><span class="option-spec">${escapeHtml(getPartSpec(activeCategory, part))}</span></span>
  </button>`).join("");
  searchInput.setAttribute("aria-expanded", "true");
  if (highlightedPickerPartId) searchInput.setAttribute("aria-activedescendant", `picker-option-${highlightedPickerPartId}`);
}

function setHighlightedPickerOption(option) {
  pickerOptions.querySelectorAll(".picker-option.keyboard-active").forEach((item) => item.classList.remove("keyboard-active"));
  highlightedPickerPartId = option?.dataset.partId ?? null;
  if (option) {
    option.classList.add("keyboard-active");
    searchInput.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  } else {
    searchInput.removeAttribute("aria-activedescendant");
  }
}

function movePickerHighlight(direction, moveFocus = false) {
  const options = [...pickerOptions.querySelectorAll(".picker-option:not(:disabled)")];
  if (!options.length) return null;
  const currentIndex = options.findIndex((option) => option.dataset.partId === highlightedPickerPartId);
  const nextIndex = currentIndex < 0
    ? (direction > 0 ? 0 : options.length - 1)
    : Math.max(0, Math.min(options.length - 1, currentIndex + direction));
  const nextOption = options[nextIndex];
  setHighlightedPickerOption(nextOption);
  if (moveFocus) nextOption.focus();
  return nextOption;
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 2400);
}

function openPicker(categoryId) {
  if (activeInstallation) {
    const message = activeInstallation.node.dataset.assemblyPart === "motherboard"
      ? "motherboardMounting"
      : "installationInProgress";
    showToast(translate(language, message));
    return;
  }
  if (psuPowerAnimating || powerOnAnimating) {
    showToast(translate(language, psuPowerAnimating ? "powerConnectionInProgress" : "systemBooting"));
    return;
  }
  if (categoryId !== "motherboard" && !motherboardMounted) {
    if (build.motherboard) {
      showToast(translate(language, "motherboardMounting"));
      return;
    }
    showToast(translate(language, "motherboardFirst"));
    categoryId = "motherboard";
  }
  activeCategory = categoryId;
  pickerTitleEl.textContent = translate(language, categoryById[categoryId].labelKey);
  searchInput.value = "";
  pickerVisibleLimit = 100;
  highlightedPickerPartId = null;
  searchInput.removeAttribute("aria-activedescendant");
  renderPickerOptions();
  dialog.showModal();
  searchInput.focus();
}

builderTabList.addEventListener("click", (event) => {
  const tab = event.target.closest('[role="tab"]');
  if (!tab || tab.disabled) return;
  if (tab === performanceTab) setBuilderTab("performance");
  else if (tab === gamepadTab) setBuilderTab("gamepad");
  else if (tab === builderTab) setBuilderTab("builder");
});

builderTabList.addEventListener("keydown", (event) => {
  const tabs = [builderTab, performanceTab, gamepadTab].filter((tab) => tab && !tab.disabled);
  const currentIndex = tabs.indexOf(event.target);
  if (currentIndex < 0) return;
  let nextIndex = currentIndex;
  if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
  else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = tabs.length - 1;
  else return;
  event.preventDefault();
  const target = tabs[nextIndex] === performanceTab ? "performance" : tabs[nextIndex] === gamepadTab ? "gamepad" : "builder";
  setBuilderTab(target, true);
});

partsList.addEventListener("click", (event) => {
  const row = event.target.closest("[data-category]");
  if (row) openPicker(row.dataset.category);
});

pickerOptions.addEventListener("click", (event) => {
  const option = event.target.closest("[data-part-id]");
  if (!option || !activeCategory) return;
  if (activeInstallation || psuPowerAnimating || powerOnAnimating) {
    showToast(translate(language, psuPowerAnimating ? "powerConnectionInProgress" : "installationInProgress"));
    return;
  }
  if (activeCategory === "motherboard" && build.motherboard === option.dataset.partId && motherboardMounted) {
    dialog.close();
    return;
  }
  if (
    activeCategory === "motherboard"
    && build.motherboard
    && build.motherboard !== option.dataset.partId
    && categories.some(({ id }) => id !== "motherboard" && build[id])
  ) {
    showToast(translate(language, "motherboardChangeBlocked"));
    return;
  }
  if (build[activeCategory] === option.dataset.partId && installedParts.has(activeCategory)) {
    dialog.close();
    return;
  }
  powerDown();
  if (activeCategory === "psu") resetPowerConnection();
  if (activeCategory === "motherboard" && build.motherboard !== option.dataset.partId) {
    motherboardMounted = false;
  }
  installedParts.delete(activeCategory);
  build[activeCategory] = option.dataset.partId;
  if (activeCategory === "memory") {
    const selectedMemory = catalog.memory.find((part) => part.id === option.dataset.partId);
    memoryModuleCount = selectedMemory?.capacity === 4 ? 1 : selectedMemory?.capacity >= 192 ? 4 : 2;
  }
  lastInstalledCategory = activeCategory;
  render(activeCategory);
  dialog.close();
});

memoryModuleControl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-memory-count]");
  if (!button) return;
  if (activeInstallation || psuPowerAnimating || powerOnAnimating) {
    showToast(translate(language, psuPowerAnimating ? "powerConnectionInProgress" : "installationInProgress"));
    return;
  }
  const nextCount = Number(button.dataset.memoryCount);
  if (![1, 2, 4].includes(nextCount) || nextCount === memoryModuleCount) return;
  memoryModuleCount = nextCount;
  if (build.memory && installedParts.has("memory")) {
    powerDown();
    installedParts.delete("memory");
    lastInstalledCategory = "memory";
    render("memory");
  } else {
    render();
  }
});

searchInput.addEventListener("input", () => {
  pickerVisibleLimit = 100;
  if (pickerRenderFrame !== null) cancelAnimationFrame(pickerRenderFrame);
  pickerRenderFrame = requestAnimationFrame(() => {
    pickerRenderFrame = null;
    renderPickerOptions();
  });
});
pickerLoadMore.addEventListener("click", () => {
  pickerVisibleLimit += 100;
  renderPickerOptions();
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    movePickerHighlight(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Enter" && highlightedPickerPartId) {
    const option = [...pickerOptions.querySelectorAll(".picker-option")]
      .find((item) => item.dataset.partId === highlightedPickerPartId);
    if (option && !option.disabled) {
      event.preventDefault();
      option.click();
    }
  }
});
pickerOptions.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  if (!event.target.closest(".picker-option")) return;
  event.preventDefault();
  movePickerHighlight(event.key === "ArrowDown" ? 1 : -1, true);
});
pickerOptions.addEventListener("focusin", (event) => {
  const option = event.target.closest(".picker-option");
  if (option) setHighlightedPickerOption(option);
});
closePickerBtn.addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  highlightedPickerPartId = null;
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.removeAttribute("aria-activedescendant");
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
function updateResolution(nextResolution) {
  resolutionSelect.value = nextResolution;
  performanceResolutionSelect.value = nextResolution;
  const parts = getSelectedParts();
  renderEstimate(parts);
  renderGamePerformance(parts);
}

resolutionSelect.addEventListener("change", () => updateResolution(resolutionSelect.value));
performanceResolutionSelect.addEventListener("change", () => updateResolution(performanceResolutionSelect.value));
gameSearchInput.addEventListener("input", renderGameCards);
gameGenreFilter.addEventListener("change", renderGameCards);
gameSortFilter.addEventListener("change", renderGameCards);
gameReleaseFilter.addEventListener("change", renderGameCards);

themeToggleBtn.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  preferenceStorage?.setItem("rigcraft-theme", root.dataset.theme);
  updateThemeUi();
});

languageTrigger.addEventListener("click", () => {
  if (languageMenu.hidden || languageMenu.classList.contains("is-closing")) openLanguageMenu();
  else closeLanguageMenu();
});

languageTrigger.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    openLanguageMenu(true, event.key === "ArrowUp");
  } else if (event.key === "Escape" && !languageMenu.hidden) {
    event.preventDefault();
    closeLanguageMenu(true);
  }
});

languageMenu.addEventListener("click", (event) => {
  const option = event.target.closest(".language-option");
  if (option) setLanguage(option.dataset.language);
});

languageMenu.addEventListener("keydown", (event) => {
  const currentOption = event.target.closest(".language-option");
  const currentIndex = languageOptions.indexOf(currentOption);
  if (currentIndex < 0) return;

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    focusLanguageOption((currentIndex + direction + languageOptions.length) % languageOptions.length);
  } else if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    focusLanguageOption(event.key === "Home" ? 0 : languageOptions.length - 1);
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    currentOption.click();
  } else if (event.key === "Escape") {
    event.preventDefault();
    closeLanguageMenu(true);
  } else if (event.key === "Tab") {
    closeLanguageMenu();
  }
});

languageMenu.addEventListener("animationend", (event) => {
  if (event.target === languageMenu && languageMenu.classList.contains("is-closing")) {
    clearTimeout(languageMenuCloseTimer);
    languageMenuCloseTimer = null;
    languageMenu.hidden = true;
    languageMenu.classList.remove("is-closing");
  }
});

document.addEventListener("click", (event) => {
  if (!languagePicker.contains(event.target)) closeLanguageMenu();
});

resetBuildBtn.addEventListener("click", () => {
  cancelInstallation();
  resetPowerConnection();
  build = {};
  installedParts.clear();
  motherboardMounted = false;
  lastInstalledCategory = null;
  resolutionSelect.value = "1440p";
  performanceResolutionSelect.value = "1440p";
  render();
  showToast(translate(language, "resetNotice"));
});

render();
})();


