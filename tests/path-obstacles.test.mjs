import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nodeRequire = createRequire(import.meta.url);
const cache = new Map();

function load(rel) {
  const file = path.join(root, rel.endsWith(".ts") ? rel : `${rel}.ts`);
  if (cache.has(file)) return cache.get(file);
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  cache.set(file, mod.exports);
  const req = (id) => (id.startsWith("@/") ? load(id.slice(2)) : nodeRequire(id));
  new Function("require", "module", "exports", outputText)(req, mod, mod.exports);
  return mod.exports;
}

const FIXED = [2, 3, 4, 5, 6, 7].map((y) => y * 16 + 7).concat([0, 1, 2, 3].map((y) => y * 16 + 11));

function key(walls) {
  return [...walls].sort((a, b) => a - b).join(",");
}

test("random obstacle layouts leave start and goal clear and are not the old fixed walls", () => {
  const { randomObstacles, PATH_START, PATH_GOAL } = load("lib/path-obstacles");
  assert.equal(PATH_START, 4 * 16 + 1);
  assert.equal(PATH_GOAL, 5 * 16 + 14);
  const seen = new Set();
  for (let i = 0; i < 24; i++) {
    const walls = randomObstacles();
    assert.ok(walls instanceof Set);
    assert.ok(walls.size > 0, "layout should place some obstacles");
    assert.equal(walls.has(PATH_START), false);
    assert.equal(walls.has(PATH_GOAL), false);
    for (const cell of walls) {
      assert.ok(Number.isInteger(cell) && cell >= 0 && cell < 16 * 10, `cell ${cell}`);
    }
    assert.notEqual(key(walls), key(FIXED));
    seen.add(key(walls));
  }
  assert.ok(seen.size >= 8, `expected varied layouts, got ${seen.size}`);
});

test("each Add obstacles click produces a different layout from the previous one", () => {
  const { randomObstacles } = load("lib/path-obstacles");
  let prev = randomObstacles();
  for (let i = 0; i < 12; i++) {
    const next = randomObstacles(Math.random, prev);
    assert.notEqual(key(next), key(prev));
    prev = next;
  }
});

test("the Autopilot demo exposes Add obstacles and no longer starts on the fixed walls", () => {
  const src = readFileSync(path.join(root, "components/demos/PathDemo.tsx"), "utf8");
  assert.match(src, /Add obstacles/);
  assert.match(src, /randomObstacles/);
  assert.doesNotMatch(src, /const INITIAL/);
  assert.match(src, /Add obstacles for a new random layout/);
});
