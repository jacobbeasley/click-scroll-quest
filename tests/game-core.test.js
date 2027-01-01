import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { GAME_CONFIG } from "../src/config.js";
import { LEVELS, generateComputerTask } from "../src/data/computer-levels.js";
import { generateLevelMaze, findPath } from "../src/maze-gen.js";
import { createProfile, loadState, setResumeScene, addHallOfFameEntry, STORAGE_KEY } from "../src/storage.js";

function makeMemStorage() {
  const map = new Map();
  return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) };
}

test("same-origin isolation guard: unique storageKey, cachePrefix, and manifest id", () => {
  assert.equal(GAME_CONFIG.storageKey, "csq_game_state_v1");
  assert.equal(STORAGE_KEY, "csq_game_state_v1");
  assert.equal(GAME_CONFIG.cachePrefix, "csq-pwa-");
  const manifest = JSON.parse(fs.readFileSync(path.resolve("manifest.webmanifest"), "utf8"));
  assert.equal(manifest.id, "/click-scroll-quest/");
  const sw = fs.readFileSync(path.resolve("sw.js"), "utf8");
  assert.ok(sw.includes('const CACHE_PREFIX = "csq-pwa-"'));
});

test("all 7 Computer Basics worlds have valid mazes, sprites, 10+ quips, and tasks", () => {
  assert.equal(LEVELS.length, 7);
  for (const lvl of LEVELS) {
    const maze = generateLevelMaze(lvl, 2026);
    const p = findPath(maze.grid, maze.w, maze.h, maze.start.x, maze.start.y, maze.exit.x, maze.exit.y);
    assert.ok(p && p.length > 0, `Exit unreachable in ${lvl.id}`);
    for (const m of [...lvl.monsters, lvl.boss]) {
      assert.ok(m.quips.length >= 10);
      assert.ok(m.defeatQuips.length >= 4);
      assert.ok(fs.existsSync(path.resolve(m.sprite)), `Missing sprite ${m.sprite}`);
    }
    for (let i = 0; i < 6; i++) {
      const task = generateComputerTask(lvl.id);
      assert.ok(task.kind && task.prompt && task.spoken);
    }
  }
});

test("profile & Hall of Fame storage", () => {
  const mem = makeMemStorage();
  const { profile } = createProfile("Boaz", "boaz", mem, 3030);
  setResumeScene({ screen: "maze", profileId: profile.id, levelId: "click" }, mem);
  assert.equal(loadState(mem).resumeScene.screen, "maze");
  addHallOfFameEntry({ name: "Boaz", heroId: "boaz", stars: 18, levelReached: 7, levelName: "Computer Wizard Castle", outcome: "victory" }, mem);
  assert.equal(loadState(mem).hallOfFame[0].stars, 18);
});

test("right-click tasks cycle across 6 varied items with unique silly and correct actions", () => {
  const seen = new Set();
  for (let i = 0; i < 120; i++) {
    const task = generateComputerTask("dblclick");
    if (task.kind === "rightclick") {
      assert.ok(task.rcItem && task.rcSilly && task.rcCorrect);
      assert.notEqual(task.rcSilly, task.rcCorrect);
      seen.add(task.rcItem);
    }
  }
  assert.equal(seen.size, 6, `Expected 6 varied right-click items, got ${seen.size}`);
});
