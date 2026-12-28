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

const { ask } = load("lib/brain-kb");
const { projects } = load("data/projects");
const { graphNodes } = load("data/graph");
const ids = new Set(projects.map((p) => p.id));

test("keywords from the removed AuraMed project do not throw", () => {
  for (const q of ["Do you know React?", "fastapi", "typescript", "full stack", "offline", "auramed"]) {
    assert.doesNotThrow(() => ask(q), q);
  }
});

test("questions about the drone answer with VanniKawachh", () => {
  for (const q of ["Tell me about VanniKawachh", "What is the drone project?", "autonomous drone", "drone computer vision"]) {
    assert.equal(ask(q).sources[0]?.href, "/projects#vannikawachh", q);
  }
});

test("existing project answers still resolve", () => {
  assert.equal(ask("Tell me about SecondBrain").sources[0].href, "/projects#secondbrain");
  assert.equal(ask("What have you built with computer vision?").sources[0].href, "/projects#gesture");
  assert.equal(ask("autopilot").sources[0].href, "/projects#autopilot");
});

test("project anchors point at existing projects", () => {
  const about = readFileSync(path.join(root, "app/(brain)/about/page.tsx"), "utf8");
  const hrefs = [...graphNodes.map((n) => n.href), ...[...about.matchAll(/href="([^"]+)"/g)].map((m) => m[1])];
  for (const href of hrefs) {
    if (href.startsWith("/projects#")) assert.ok(ids.has(href.split("#")[1]), href);
  }
});
