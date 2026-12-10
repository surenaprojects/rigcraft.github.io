import test from "node:test";
import assert from "node:assert/strict";
import "../src/game-catalog.js";
import "../src/performance.js";

const { estimateGamePerformance } = globalThis.RigcraftPerformance;
const games = estimateGamePerformance({ score: 50 }, { score: 50 }, "1440p");

test("game catalog exposes a broad selection with unique normalized names", () => {
  assert.ok(games.length > 200, "expected the full game catalog");
  const names = games.map(({ name }) => name.trim().toLocaleLowerCase());
  assert.equal(new Set(names).size, names.length, "duplicate game names should be merged");
  const ids = games.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length, "game ids should be unique");
});

test("curated Battle.net metadata wins over generated Steam duplicates", () => {
  const diablo = games.find(({ name }) => name === "Diablo IV");
  assert.ok(diablo);
  assert.equal(diablo.id, "diablo-4");
  assert.equal(diablo.genre, "Action RPG");
  assert.equal(diablo.platform, "Battle.net");
});

test("every estimated game has a usable frame rate or an explicit unavailable flag", () => {
  for (const game of games) {
    if (game.fpsAvailable === false) {
      assert.equal(game.fps, null);
      continue;
    }
    assert.ok(Number.isFinite(game.fps) && game.fps >= 0, `${game.name} should have a finite FPS estimate`);
    assert.ok(game.progress <= game.progressMaximum);
  }
});
