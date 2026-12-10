(() => {
// ── Static game metadata ──
/**
 * Genre label per featured game id, used when a game entry carries no explicit genre.
 * Steam app headers provide each title's own artwork; FPS values remain modeled estimates.
 */
const featuredGenres = {
  cyberpunk: "RPG", "counter-strike": "FPS", "baldurs-gate": "RPG", forza: "Racing", apex: "FPS",
  "elden-ring": "Action RPG", dota2: "MOBA", pubg: "Battle Royale", "red-dead-2": "Action Adventure",
  hogwarts: "RPG", witcher3: "RPG", helldivers2: "Co-op Shooter", "black-myth": "Action RPG",
  satisfactory: "Simulation", "marvel-rivals": "Hero Shooter", stardew: "Simulation", warframe: "Action RPG",
  "monster-hunter-wilds": "Action RPG", civilization7: "Strategy", "silent-hill-2": "Horror",
  "resident-evil-4": "Horror", palworld: "Survival", "path-of-exile-2": "Action RPG",
  "kingdom-come-2": "RPG", "clair-obscur": "RPG", "doom-eternal": "FPS", "no-mans-sky": "Adventure",
  terraria: "Sandbox", "the-finals": "Shooter", destiny2: "Looter Shooter", hades2: "Roguelike", silksong: "Metroidvania",
};
// ── Steam artwork lookup ──
/**
 * Header-image URLs keyed by Steam app ID; primary art source for featured titles.
 */
const steamArtwork = {
  4348910: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4348910/837d8597c8e8f6c8f75c4b35fc435d780803a922/header.jpg?t=1795024727",
  4262460: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/4262460/db8e0cf43c9475b96fb9446b4908de79fcb9f619/header.jpg?t=1795595062",
  4115450: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/4115450/7f882f889630270d3d3fb93825ac6f55b55e7a6c/header.jpg?t=1793261976",
  3393110: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3393110/10aa4b096ebe6af0d1dd7882e5ba004271aef6f7/header.jpg?t=1792771538",
  3218230: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3218230/header.jpg?t=1795187528",
  3321460: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3321460/236f3814be7a97d86831800691b6096d449222a8/header.jpg?t=1795743151",
  3764200: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3764200/ce5437442768e38eb575f205ab9397d0264017b0/header.jpg?t=1779840172",
  2483190: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2483190/c53fe3362cc3267a5d34aca3e796b90963e0e23f/header_alt_assets_6.jpg?t=1795104806",
  2320980: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2320980/header.jpg?t=1795188383",
  2272360: "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2272360/f50a309da98ef75cbdae400a7d492e36314ce415/header.jpg?t=1796146711",
  2344520: "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2344520/80f21a42e378b93e8fbb68ee43103be8ab84891b/header.jpg?t=1796148026",
};
// ── Release dates ──
/**
 * Known release dates keyed by Steam app ID (ISO date strings).
 */
const steamReleaseDates = {
  4348910: "2026-10-28", 4262460: "2026-11-04", 4115450: "2026-10-28",
  3393110: "2026-10-05", 3218230: "2026-11-03", 3321460: "2026-03-19",
  3764200: "2026-02-26", 2483190: "2026-05-19", 2320980: "2026-11-03", 2272360: "2026-12-03",
};
// ── Battle.net / Blizzard artwork lookup ──
/**
 * Cover art keyed by game slug for Battle.net and other non-Steam titles.
 */
const battleNetArtwork = {
  "diablo": "https://images.launchbox-app.com/263cda4d-ee75-4c30-9d1c-1a8250e7e777.jpg",
  "diablo-2-resurrected": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2536520/8cfd8f0d73075b10b3b58d9eccfee799baffab79/header.jpg?t=1774399170",
  "diablo-3": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blte3178c04d93773f1/67ce27f440e6651e27e17582/og_image.webp",
  "diablo-4": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2344520/80f21a42e378b93e8fbb68ee43103be8ab84891b/header.jpg?t=1796148026",
  "diablo-4-lord-of-hatred": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt7e63ffa7acc28b95/692f34c7826cf18bafcedc51/d4-open-graph_001.jpg",
  "diablo-immortal": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt47deaa9e2be4b752/6a1f4beaeb54a6907d694fb8/DI_Warlock_OG-Image@2x_enUS.jpg",
  "hearthstone": "https://gfn.co.kr/en/games/media/images/art_image-hearthstone-e41ed21d.original.jpg",
  "overwatch": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2357570/5c208b2699cd38ed6125d039be388fa744db54a4/header_alt_assets_23.jpg?t=1793732501",
  "heroes-of-the-storm": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt8c01f980b76eb350/67ce291560fcdc2c6cfed487/og_image.webp",
  "starcraft-2": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/bltbe2068a317e02d9f/6966bac0fb2fd910dbda4a26/og_image.webp",
  "starcraft-remastered": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/bltbe2068a317e02d9f/6966bac0fb2fd910dbda4a26/og_image.webp",
  "warcraft-3-reforged": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt806d59ff0b4e0508/6aa88158ad9209ba7f5629ef/rebirth_og.png",
  "warcraft-2-remastered": "https://cdn.mobygames.com/covers/20366548-warcraft-ii-remastered-windows-apps-front-cover.png",
  "warcraft-remastered": "https://blz-contentstack-images.akamaized.net/v3/assets/blt9c12f249ac15c7ec/blt806d59ff0b4e0508/6aa88158ad9209ba7f5629ef/rebirth_og.png",
  "blizzard-arcade-collection": "https://store-images.s-microsoft.com/image/apps.63456.13671034320798713.4a398425-51cb-4cee-8382-a58272bf142f.ba9fa056-33c5-42d7-922d-a29d6bf32db0",
  "call-of-duty-hq": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-black-ops-7": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-modern-warfare-4": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-black-ops-6": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-black-ops-cold-war": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1985810/header.jpg?t=1780964053",
  "call-of-duty-black-ops-4": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-modern-warfare-3-2023": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-modern-warfare-2-2022": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/23af6cf41e2d09620caa07700a4cb3288dbcbaa8/header.jpg?t=1794591176",
  "call-of-duty-modern-warfare-2019": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2000950/header.jpg?t=1778886798",
  "call-of-duty-vanguard": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1985820/header.jpg?t=1780964151",
  "crash-bandicoot-4": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1378990/header.jpg?t=1755191015",
  "tony-hawk-1-2": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2395210/header.jpg?t=1754500878",
  "tony-hawk-3-4": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2545710/header.jpg?t=1771354447",
  "avowed": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2457220/header.jpg?t=1771352530",
  "sea-of-thieves": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172620/579c6d544424019a032f4add98e8f923925c1cef/header.jpg?t=1793617680",
  "doom-the-dark-ages": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3017860/header.jpg?t=1793834110",
  "outer-worlds-2": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1449110/fe273e39cbaf4997d1c8e53879800f07dba0ee03/header.jpg?t=1794935549",
  "witcher-3-remastered": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/292030/4b5b1ba5061b8a992cc69ac58b4245434edb4296/header.jpg?t=1793900434",
  "cyberpunk-2077-battlenet": "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/48a93d6445a67520ea49833c93dae8f2e68fc540/header_alt_assets_9.jpg?t=1794474878",
};
// ── Featured game catalog ──
/**
 * Curated featured games. `base` is the reference FPS at 1440p; `cpuWeight`/`gpuWeight`
 * split how much each component influences the estimate; `cap` clamps the final FPS
 * (engine or refresh limits).
 */
const featuredGames = [
  { id: "cyberpunk", name: "Cyberpunk 2077", appId: 1091500, icon: "CP", base: 62, cpuWeight: 0.12, gpuWeight: 0.88, color: "cyberpunk" },
  { id: "counter-strike", name: "Counter-Strike 2", appId: 730, icon: "CS", base: 185, cpuWeight: 0.42, gpuWeight: 0.58, color: "counter-strike" },
  { id: "baldurs-gate", name: "Baldur’s Gate 3", appId: 1086940, icon: "BG", base: 105, cpuWeight: 0.32, gpuWeight: 0.68, color: "baldurs-gate" },
  { id: "forza", name: "Forza Horizon 5", appId: 1551360, icon: "FH", base: 112, cpuWeight: 0.2, gpuWeight: 0.8, color: "forza" },
  { id: "apex", name: "Apex Legends", appId: 1172470, icon: "A", base: 145, cpuWeight: 0.3, gpuWeight: 0.7, color: "apex" },
  { id: "elden-ring", name: "Elden Ring", appId: 1245620, icon: "ER", base: 60, cpuWeight: 0.35, gpuWeight: 0.65, color: "elden-ring", cap: 60 },
  { id: "dota2", name: "Dota 2", appId: 570, icon: "D2", base: 190, cpuWeight: 0.42, gpuWeight: 0.58, color: "dota2" },
  { id: "pubg", name: "PUBG: Battlegrounds", appId: 578080, icon: "PUBG", base: 105, cpuWeight: 0.35, gpuWeight: 0.65, color: "pubg" },
  { id: "red-dead-2", name: "Red Dead Redemption 2", appId: 1174180, icon: "RDR", base: 82, cpuWeight: 0.18, gpuWeight: 0.82, color: "red-dead" },
  { id: "hogwarts", name: "Hogwarts Legacy", appId: 990080, icon: "HL", base: 78, cpuWeight: 0.2, gpuWeight: 0.8, color: "hogwarts" },
  { id: "witcher3", name: "The Witcher 3: Wild Hunt", appId: 292030, icon: "W3", base: 120, cpuWeight: 0.22, gpuWeight: 0.78, color: "witcher" },
  { id: "helldivers2", name: "Helldivers 2", appId: 553850, icon: "HD2", base: 78, cpuWeight: 0.32, gpuWeight: 0.68, color: "helldivers" },
  { id: "black-myth", name: "Black Myth: Wukong", appId: 2358720, icon: "BMW", base: 52, cpuWeight: 0.12, gpuWeight: 0.88, color: "black-myth" },
  { id: "satisfactory", name: "Satisfactory", appId: 526870, icon: "S", base: 85, cpuWeight: 0.45, gpuWeight: 0.55, color: "satisfactory" },
  { id: "marvel-rivals", name: "Marvel Rivals", appId: 2767030, icon: "MR", base: 100, cpuWeight: 0.32, gpuWeight: 0.68, color: "marvel-rivals" },
  { id: "stardew", name: "Stardew Valley", appId: 413150, icon: "SV", base: 240, cpuWeight: 0.4, gpuWeight: 0.6, color: "stardew", cap: 240 },
  { id: "warframe", name: "Warframe", appId: 230410, icon: "W", base: 180, cpuWeight: 0.28, gpuWeight: 0.72, color: "warframe" },
  { id: "monster-hunter-wilds", name: "Monster Hunter Wilds", appId: 2246340, icon: "MH", base: 62, cpuWeight: 0.2, gpuWeight: 0.8, color: "monster-hunter" },
  { id: "civilization7", name: "Civilization VII", appId: 1295660, icon: "C7", base: 80, cpuWeight: 0.52, gpuWeight: 0.48, color: "civilization" },
  { id: "silent-hill-2", name: "Silent Hill 2", appId: 2124490, icon: "SH2", base: 68, cpuWeight: 0.18, gpuWeight: 0.82, color: "silent-hill" },
  { id: "resident-evil-4", name: "Resident Evil 4", appId: 2050650, icon: "RE4", base: 100, cpuWeight: 0.18, gpuWeight: 0.82, color: "resident-evil" },
  { id: "palworld", name: "Palworld", appId: 1623730, icon: "P", base: 83, cpuWeight: 0.32, gpuWeight: 0.68, color: "palworld" },
  { id: "path-of-exile-2", name: "Path of Exile 2", appId: 2694490, icon: "POE2", base: 112, cpuWeight: 0.32, gpuWeight: 0.68, color: "path-of-exile" },
  { id: "kingdom-come-2", name: "Kingdom Come: Deliverance II", appId: 1771300, icon: "KC2", base: 72, cpuWeight: 0.28, gpuWeight: 0.72, color: "kingdom-come" },
  { id: "clair-obscur", name: "Clair Obscur: Expedition 33", appId: 1903340, icon: "E33", base: 92, cpuWeight: 0.2, gpuWeight: 0.8, color: "clair-obscur" },
  { id: "doom-eternal", name: "DOOM Eternal", appId: 782330, icon: "D", base: 185, cpuWeight: 0.2, gpuWeight: 0.8, color: "doom" },
  { id: "no-mans-sky", name: "No Man’s Sky", appId: 275850, icon: "NMS", base: 98, cpuWeight: 0.25, gpuWeight: 0.75, color: "no-mans-sky" },
  { id: "terraria", name: "Terraria", appId: 105600, icon: "T", base: 240, cpuWeight: 0.4, gpuWeight: 0.6, color: "terraria", cap: 240 },
  { id: "the-finals", name: "THE FINALS", appId: 2073850, icon: "F", base: 120, cpuWeight: 0.4, gpuWeight: 0.6, color: "the-finals" },
  { id: "destiny2", name: "Destiny 2", appId: 1085660, icon: "D2", base: 130, cpuWeight: 0.32, gpuWeight: 0.68, color: "destiny" },
  { id: "hades2", name: "Hades II", appId: 1145350, icon: "H2", base: 200, cpuWeight: 0.35, gpuWeight: 0.65, color: "hades" },
  { id: "silksong", name: "Hollow Knight: Silksong", appId: 1030300, icon: "HK", base: 200, cpuWeight: 0.35, gpuWeight: 0.65, color: "silksong" },
].map((game) => ({ ...game, genre: game.genre ?? featuredGenres[game.id] ?? "Popular", releaseDate: game.releaseDate ?? steamReleaseDates[game.appId], art: steamArtwork[game.appId] ?? `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appId}/header.jpg` }));
// Backfill missing genre, release date, and artwork; fall back to Steam's generic header image.

// ── Merge runtime catalog games ──
// Dedupe bookkeeping: app IDs and normalized lowercased names already present.
const normalizeGameName = (name) => String(name).trim().toLocaleLowerCase();
const featuredAppIds = new Set(featuredGames.map(({ appId }) => appId));
const seenAppIds = new Set(featuredAppIds);
const seenNames = new Set(featuredGames.map(({ name }) => normalizeGameName(name)));
const additionalGames = [];
// Pull in games exposed at runtime by other scripts. Battle.net entries are
// checked before the large generated Steam catalog so curated metadata wins.
for (const game of [...(globalThis.RigcraftLatestGames ?? []), ...(globalThis.RigcraftBattleNetGames ?? []), ...(globalThis.RigcraftGameCatalog ?? [])]) {
  const name = normalizeGameName(game.name);
  if ((game.appId && seenAppIds.has(game.appId)) || seenNames.has(name)) {
    // Duplicate of an existing entry: attach platform/artwork to it instead of adding a row.
    const existing = featuredGames.find((entry) => (game.appId && entry.appId === game.appId) || normalizeGameName(entry.name) === name)
      ?? additionalGames.find((entry) => (game.appId && entry.appId === game.appId) || normalizeGameName(entry.name) === name);
    if (existing && game.platform) {
      existing.platform = game.platform;
      existing.art = battleNetArtwork[game.id] ?? steamArtwork[game.appId] ?? existing.art;
    }
    continue;
  }
  // New title: record it and backfill release date/artwork with the same fallback chain.
  if (game.appId) seenAppIds.add(game.appId);
  seenNames.add(name);
  additionalGames.push({ ...game, releaseDate: game.releaseDate ?? steamReleaseDates[game.appId], art: game.art ?? battleNetArtwork[game.id] ?? steamArtwork[game.appId] ?? (game.appId ? `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appId}/header.jpg` : "") });
}
const games = [...featuredGames, ...additionalGames];

// ── FPS estimation model ──
/**
 * Multipliers applied to the base FPS per target resolution (1440p is the reference).
 */
const resolutionFactors = { "720p": 1.7, "1080p": 1.28, "1440p": 1, "4k": 0.66 };
/**
 * Upper bound for progress-bar values so UI bars never exceed their maximum.
 */
const progressMaximum = 600;

/**
 * Estimates FPS for every known game given a CPU/GPU pair and target resolution.
 * @param {{score: number}} cpu - Selected processor with a numeric score.
 * @param {{score: number}} gpu - Selected graphics card with a numeric score.
 * @param {string} [resolution="1440p"] - Target resolution key.
 * @returns {Array<object>} Game entries enriched with fps, resolutionLabel, and progress;
 *                          fps is null when the game has no PC benchmark data.
 */
function estimateGamePerformance(cpu, gpu, resolution = "1440p") {
  // Without valid component scores there is nothing to estimate.
  if (!cpu || !gpu || !Number.isFinite(cpu.score) || !Number.isFinite(gpu.score)) return [];
  const resolutionFactor = resolutionFactors[resolution] ?? resolutionFactors["1440p"];
  const resolutionLabel = { "720p": "720p", "1080p": "1080p", "1440p": "2K (1440p)", "4k": "4K" }[resolution] ?? "2K (1440p)";
  return games.map((game) => {
    // Titles without official PC data show no frame-rate estimate.
    if (game.fpsAvailable === false) return { ...game, fps: null, resolutionLabel, progress: 0, progressMaximum, fpsAvailable: false };
    // Score ratios are floored so very weak parts cannot collapse the estimate, then weighted per game.
    const cpuFactor = Math.max(0.55, cpu.score / 50) ** game.cpuWeight;
    const gpuFactor = Math.max(0.2, gpu.score / 50) ** game.gpuWeight;
    const estimate = Math.round(game.base * cpuFactor * gpuFactor * resolutionFactor);
    // Respect engine/refresh FPS caps when the game defines one.
    const fps = game.cap ? Math.min(game.cap, estimate) : estimate;
    return { ...game, fps, resolutionLabel, progress: Math.min(progressMaximum, fps), progressMaximum };
  });
}

// ── Public API ──
globalThis.RigcraftPerformance = { estimateGamePerformance };
})();
