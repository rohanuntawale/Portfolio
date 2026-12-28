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

const { droneParts, missionStages, droneStack } = load("data/vannikawachh");
const { MISSION_LENGTH, sampleMission, stageStart } = load("lib/drone-mission");
const { graphEdges } = load("data/graph");

test("VanniKawachh content follows the drone repository", () => {
  const card = projects.find((p) => p.id === "vannikawachh");
  const text = JSON.stringify([card, droneParts, missionStages, droneStack, ask("vannikawachh").text]);
  for (const stale of ["PX4", "ROS 2", "ArUco", "6C", "OpenCV", "carbon", "first-aid", "DELIVERING"]) {
    assert.ok(!text.toLowerCase().includes(stale.toLowerCase()), stale);
  }
  for (const fact of ["Pixhawk 2.4.8", "ArduPilot", "F450", "Raspberry Pi 4B", "Pi Camera Module 3"]) {
    assert.ok(text.includes(fact), fact);
  }
  assert.match(ask("Tell me about VanniKawachh").text, /integrating the hardware with the software/);
  assert.equal(ask("What did you build with ArduPilot?").sources[0].href, "/projects#vannikawachh");
  assert.notEqual(ask("I want to explore your skills").sources[0].href, "/projects#vannikawachh");
  assert.ok(!graphEdges.some(([a, b]) => a === "vannikawachh" && b === "cv"));
  for (const s of droneStack) assert.ok(card.stack.includes(s), s);
});

test("every mission stage explains a labelled drone part", () => {
  const partIds = new Set(droneParts.map((p) => p.id));
  assert.equal(partIds.size, droneParts.length);
  for (const s of missionStages) assert.ok(partIds.has(s.part), s.id);
  missionStages.forEach((s, i) => assert.equal(sampleMission(stageStart(i) + 0.01).stage.id, s.id));
});

test("the mission loops smoothly within its flight area", () => {
  let prev = sampleMission(0);
  for (let t = 0.02; t <= MISSION_LENGTH + 0.02; t += 0.02) {
    const s = sampleMission(t);
    assert.ok(Math.hypot(s.x - prev.x, s.y - prev.y, s.z - prev.z) < 0.05, `jump at ${t}`);
    const turn = Math.atan2(Math.sin(s.yaw - prev.yaw), Math.cos(s.yaw - prev.yaw));
    assert.ok(Math.abs(turn) < 0.1, `snap at ${t}`);
    assert.ok(Math.abs(s.x) <= 1 && Math.abs(s.z) <= 1 && s.y >= 0 && s.y <= 1.2);
    assert.ok(s.altitudeM <= 15 && s.speedMs <= 8 && s.batteryPct > 20);
    prev = s;
  }
});

test("the drone flight does not listen to cursor movement", () => {
  const src = readFileSync(path.join(root, "components/drone/Drone3D.tsx"), "utf8");
  assert.doesNotMatch(src, /onMouseMove|onPointerMove|mousemove|pointermove|OrbitControls/);
});
