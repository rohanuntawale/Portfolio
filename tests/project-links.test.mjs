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

test("project answers resolve to the featured projects", () => {
  assert.equal(ask("Tell me about SecondBrain").sources[0].href, "/projects#secondbrain");
  assert.equal(ask("What have you built with computer vision?").sources[0].href, "/projects#speaktwin");
  assert.equal(ask("Tell me about Qwen-Gate").sources[0].href, "/projects#qwen-gate");
  assert.equal(ask("autopilot").sources[0].href, "/projects#autopilot");
  assert.equal(ask("A*").sources[0].href, "/projects#autopilot");
  assert.notEqual(ask("average storage").sources[0].href, "/projects#secondbrain");
  assert.match(ask("What did you do at GIGZS?").text, /Mar 2026 – Apr 2026/);
  assert.equal(ask("Are you open to work?").sources[0].href, "/contact");
});

test("content matches the resume and links to real repos", () => {
  assert.deepEqual(projects.map((p) => p.id), ["vannikawachh", "qwen-gate", "speaktwin", "secondbrain", "autopilot"]);
  for (const p of projects) assert.notEqual(p.href, "https://github.com/rohanuntawale", p.id);
  const { skillGroups } = load("data/skills");
  for (const g of skillGroups) for (const s of g.skills) for (const id of s.used) assert.ok(ids.has(id), id);
  const { graphEdges } = load("data/graph");
  const nodes = new Set(graphNodes.map((n) => n.id));
  for (const [a, b] of graphEdges) assert.ok(nodes.has(a) && nodes.has(b), `${a}-${b}`);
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

const demos = load("lib/demos");

test("A* finds the same length route as Dijkstra and explores less", () => {
  const grid = { w: 16, h: 10, walls: new Set([2, 3, 4, 5, 6, 7].map((y) => y * 16 + 7)) };
  const a = demos.search(grid, 65, 94, true);
  const d = demos.search(grid, 65, 94, false);
  assert.equal(a.path.length, d.path.length);
  assert.ok(a.visited.length < d.visited.length);
  assert.ok(a.path.every((i) => !grid.walls.has(i)));
  const blocked = { w: 3, h: 3, walls: new Set([1, 4, 7]) };
  assert.deepEqual(demos.search(blocked, 0, 2, true).path, []);
});

test("the gate respects budgets and serves urgent requests first", () => {
  let g = demos.enqueue(demos.newGate(), 20);
  g = demos.enqueue(g, 2, 1);
  assert.equal(g.queue[0].priority, 1);
  for (let i = 0; i < 9; i++) {
    g = demos.stepGate(g);
    for (const acc of g.accounts) assert.ok(acc.used <= acc.budget);
  }
  assert.equal(g.queue.length, 10);
  for (let i = 0; i < 20; i++) g = demos.stepGate(g);
  assert.equal(g.queue.length, 0);
});

test("retrieval ranks the relevant note and pitch detection finds a tone", () => {
  assert.equal(demos.retrieve("Can I run it locally with Ollama?")[0].passage.heading, "Models");
  assert.equal(demos.retrieve("What tools does MCP expose?")[0].passage.heading, "Tools");
  assert.equal(demos.retrieve("Why use RAG?")[0].passage.heading, "Why use RAG");
  assert.deepEqual(demos.retrieve("zebra"), []);
  const rate = 48000;
  const tone = Float32Array.from({ length: 2048 }, (_, i) => Math.sin((2 * Math.PI * 200 * i) / rate) * 0.5);
  assert.ok(Math.abs(demos.estimatePitch(tone, rate) - 200) < 5);
  assert.equal(demos.estimatePitch(new Float32Array(2048), rate), 0);
});

const graph = load("lib/constellation");
const journey = load("lib/journey");

function makeGraph() {
  const { skillAreas } = load("data/graph");
  const nodes = graph.createNodes(projects.map((p) => p.id), skillAreas.map((s) => s.id));
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const edges = graphEdges.map(([a, b]) => graph.createEdge(nodes, idx.get(a), idx.get(b)));
  return { nodes, edges, idx };
}

test("the starting constellation is settled and inside its bounds", () => {
  const { nodes, edges } = makeGraph();
  assert.deepEqual(nodes.map((n) => n.id), graphNodes.map((n) => n.id));
  assert.equal(graph.stepNodes(nodes, edges, -1, 1 / 60), 0);
  for (const n of nodes) assert.ok(Math.abs(n.x) <= graph.BOUNDS.x && Math.abs(n.y) <= graph.BOUNDS.y);
});

test("dragging a node pulls its links and the constellation settles", () => {
  const { nodes, edges, idx } = makeGraph();
  const hw = idx.get("hardware");
  const before = { ...nodes[hw] };
  const c = graph.clampToBounds(-8, 4.6);
  nodes[0].x = c.x;
  nodes[0].y = c.y;
  for (let i = 0; i < 60; i++) graph.stepNodes(nodes, edges, 0, 1 / 60);
  assert.ok(Math.hypot(nodes[hw].x - before.x, nodes[hw].y - before.y) > 0.1);
  assert.equal(nodes[0].x, c.x);
  let motion = 1;
  for (let i = 0; i < 1200 && motion > 0.0004; i++) motion = graph.stepNodes(nodes, edges, -1, 1 / 60);
  assert.ok(motion <= 0.0004, `still moving ${motion}`);
  assert.deepEqual(graph.clampToBounds(100, -100), { x: graph.BOUNDS.x, y: -graph.BOUNDS.y });
});

test("scrolling moves the camera through every stop", () => {
  assert.equal(journey.ISLANDS.length, projects.length);
  const anchors = journey.stops.map((_, i) => i * 1000);
  assert.equal(journey.stopAt(0, anchors), 0);
  assert.equal(journey.stopAt(100, anchors), 0);
  assert.ok(Math.abs(journey.stopAt(500, anchors) - 0.5) < 1e-9);
  assert.equal(journey.stopAt(1e6, anchors), anchors.length - 1);
  const cam = [0, 0, 0];
  const look = [0, 0, 0];
  assert.equal(journey.sampleStop(0, cam, look), 0);
  assert.deepEqual(cam, journey.stops[0].camera);
  assert.equal(journey.sampleStop(journey.stops.length - 1, cam, look), 1);
});

test("3D rendering caps pixel ratio and loads lazily", () => {
  const { pixelRatioFor } = load("lib/quality");
  assert.equal(pixelRatioFor("high", 3), 1.5);
  assert.equal(pixelRatioFor("low", 3), 1);
  for (const f of ["app/page.tsx", "components/drone/Drone3D.tsx", "components/graph/BrainGraph.tsx", "components/stage/WorldProvider.tsx"]) {
    const src = readFileSync(path.join(root, f), "utf8");
    assert.doesNotMatch(src, /^import (?!type)[^;]*from "(three|\.\/world)"/m, f);
  }
});

test("every project has its own 3D scene and the hero is an avatar", () => {
  for (const p of projects) {
    assert.ok(readFileSync(path.join(root, `components/stage/sculptures/${p.id}.ts`), "utf8").includes("Sculpture"), p.id);
  }
  assert.match(readFileSync(path.join(root, "components/stage/world.ts"), "utf8"), /buildAvatar\(/);
  assert.ok(journey.stops.some((s) => s.id === "island-4"));
});

test("ask answers the question that was asked", () => {
  const gigzs = ask("What did you do at GIGZS?").text;
  const qwen = ask("Tell me about Qwen-Gate").text;
  const vanni = ask("What is VanniKawachh?").text;
  const open = ask("Are you open to work?").text;
  const email = ask("What's your email?").text;
  const cgpa = ask("What is your CGPA?").text;
  const stack = ask("What stack do you use?").text;
  const who = ask("Who are you?").text;
  const answers = [gigzs, qwen, vanni, open, email, cgpa, stack, who];
  assert.equal(new Set(answers).size, answers.length);
  assert.match(gigzs, /agent workflows/i);
  assert.match(gigzs, /RAG pipelines/i);
  assert.match(qwen, /rate limit/i);
  assert.match(vanni, /women's safety/i);
  assert.match(open, /Looking for AI Engineer roles/);
  assert.match(email, /untawalerohan@gmail\.com/);
  assert.doesNotMatch(email, /Looking for AI Engineer roles/);
  assert.match(cgpa, /7\.19/);
  assert.doesNotMatch(cgpa, /Coursework/);
  assert.match(stack, /FastAPI/);
  assert.match(who, /Rohan Ninad Untawale/);
  assert.match(ask("What languages do you speak?").text, /English, Hindi and Marathi/);
  assert.match(ask("What programming languages do you know?").text, /Python, SQL and C\+\+/);
  assert.notEqual(ask("What languages do you speak?").text, ask("What programming languages do you know?").text);
});

test("every inner page names a camera view that exists", () => {
  for (const page of ["projects", "about", "journey", "contact", "facts"]) {
    const src = readFileSync(path.join(root, `app/(brain)/${page}/page.tsx`), "utf8");
    const named = [...src.matchAll(/(?:view|data-view)="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(named.length > 0, page);
    for (const v of named) assert.ok(journey.views[v], `${page}: ${v}`);
  }
  projects.forEach((_, i) => assert.ok(journey.views[`island-${i}`]));
  const anchors = [0, 1000, 2000];
  assert.equal(journey.viewAt(0, anchors), 0);
  assert.equal(journey.viewAt(400, anchors), 0);
  assert.ok(Math.abs(journey.viewAt(750, anchors) - 0.5) < 1e-9);
  assert.equal(journey.viewAt(5000, anchors), 2);
});
