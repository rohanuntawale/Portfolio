import * as THREE from "three";
import { BOUNDS, moveNode, sampleLoop, stepCircuit, type CircuitEdge, type CircuitNode } from "@/lib/circuit";
import { disposeScene, type Stage } from "./stage";
import { C, seeded } from "./palette";

export interface CircuitScene {
  nodes: CircuitNode[];
  beginDrag: (i: number, clientX: number, clientY: number) => void;
  drag: (clientX: number, clientY: number) => void;
  endDrag: () => void;
  nudge: (i: number, dx: number, dz: number) => void;
  reset: (fresh: CircuitNode[]) => void;
  setActive: (i: number) => void;
  dispose: () => void;
}

const SAMPLES = 180;
const HALF_W = 0.42;
const KERB_W = 0.16;
const BENDS = [0.22, 0.1, 0.18, 0.25, -0.15];

/** A closed strip of quads along the lap, one quad per segment. */
function ribbon(count: number, color: number) {
  const geo = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(count * 4 * 3), 3);
  pos.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", pos);
  const idx: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = i * 4;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }));
  mesh.frustumCulled = false;
  return mesh;
}

const normals = new Float32Array(SAMPLES * 2);
function computeNormals(loop: Float32Array) {
  const n = loop.length / 2;
  for (let i = 0; i < n; i++) {
    const p = (i - 1 + n) % n;
    const q = (i + 1) % n;
    const tx = loop[q * 2] - loop[p * 2];
    const tz = loop[q * 2 + 1] - loop[p * 2 + 1];
    const l = Math.hypot(tx, tz) || 1;
    normals[i * 2] = -tz / l;
    normals[i * 2 + 1] = tx / l;
  }
}

function writeRibbon(mesh: THREE.Mesh, loop: Float32Array, inner: number, outer: number, y0: number, y1 = y0) {
  const attr = mesh.geometry.attributes.position as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  const n = loop.length / 2;
  let o = 0;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 2; k++) {
      const j = k ? (i + 1) % n : i;
      const x = loop[j * 2];
      const z = loop[j * 2 + 1];
      const nx = normals[j * 2];
      const nz = normals[j * 2 + 1];
      arr[o++] = x + nx * inner;
      arr[o++] = y0;
      arr[o++] = z + nz * inner;
      arr[o++] = x + nx * outer;
      arr[o++] = y1;
      arr[o++] = z + nz * outer;
    }
  }
  attr.needsUpdate = true;
}

function lineSegments(points: number[], color: number, opacity: number) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color, transparent: true, opacity, toneMapped: false, depthWrite: false }),
  );
}

export function createCircuitScene(
  stage: Stage,
  el: HTMLElement,
  initial: CircuitNode[],
  edges: CircuitEdge[],
  labels: () => (HTMLElement | null)[],
): CircuitScene {
  const low = stage.quality === "low";
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const world = new THREE.Group();
  scene.add(world);

  const nodes = initial.map((n) => ({ ...n }));
  const cornerCount = nodes.filter((n) => n.kind === "project").length;
  // Each corner is followed by a bend point that gives the lap its shape.
  const corners = Array.from({ length: cornerCount * 2 }, () => ({ x: 0, z: 0 }));
  // Upright layouts squeeze the long axis so the lap fills a phone screen.
  let sx = 1;
  let sz = 1;
  const samples = low ? 100 : SAMPLES;
  const loop = new Float32Array(samples * 2);

  // Star chart plate: polar grid, tick marks and instanced stars.
  const chart = new THREE.Group();
  chart.position.y = -0.6;
  world.add(chart);
  const grid: number[] = [];
  const R = 13;
  const seg = low ? 48 : 96;
  for (let r = 2; r <= R; r += 1.5) {
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const b = ((i + 1) / seg) * Math.PI * 2;
      grid.push(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(b) * r, 0, Math.sin(b) * r);
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    grid.push(Math.cos(a) * 2, 0, Math.sin(a) * 2, Math.cos(a) * R, 0, Math.sin(a) * R);
  }
  chart.add(lineSegments(grid, C.paper, 0.07));

  const ticks: number[] = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const len = i % 5 === 0 ? 0.45 : 0.2;
    ticks.push(Math.cos(a) * 11, 0, Math.sin(a) * 11, Math.cos(a) * (11 + len), 0, Math.sin(a) * (11 + len));
  }
  chart.add(lineSegments(ticks, C.paper, 0.18));

  const rand = seeded(44);
  const starCount = low ? 70 : 160;
  const starGeo = new THREE.OctahedronGeometry(1, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: C.paper, transparent: true, opacity: 0.55, toneMapped: false });
  const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const starPts: THREE.Vector3[] = [];
  for (let i = 0; i < starCount; i++) {
    const r = Math.sqrt(rand()) * R;
    const a = rand() * Math.PI * 2;
    v3.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
    const size = 0.025 + Math.pow(rand(), 4) * 0.09;
    s3.set(size, size * 0.4, size);
    stars.setMatrixAt(i, m4.compose(v3, q4, s3));
    starPts.push(v3.clone());
  }
  chart.add(stars);

  // A few constellation figures joining nearby stars.
  const cons: number[] = [];
  for (let c = 0; c < 6; c++) {
    let cur = starPts[Math.floor(rand() * starCount)];
    for (let k = 0; k < 4; k++) {
      let best: THREE.Vector3 | null = null;
      let bd = Infinity;
      for (let t = 0; t < 24; t++) {
        const o = starPts[Math.floor(rand() * starCount)];
        const d = o.distanceTo(cur);
        if (d > 0.8 && d < bd) {
          bd = d;
          best = o;
        }
      }
      if (!best || bd > 3.5) break;
      cons.push(cur.x, 0.01, cur.z, best.x, 0.01, best.z);
      cur = best;
    }
  }
  chart.add(lineSegments(cons, C.paper, 0.16));

  // Track: kerb underlay, asphalt, centre line.
  const kerb = ribbon(samples, 0xffffff);
  const kerbColors = new Float32Array(samples * 4 * 3);
  const red = new THREE.Color(C.signal);
  const chalk = new THREE.Color(C.paper);
  for (let i = 0; i < samples; i++) {
    const col = Math.floor(i / 3) % 2 ? chalk : red;
    for (let k = 0; k < 4; k++) col.toArray(kerbColors, (i * 4 + k) * 3);
  }
  kerb.geometry.setAttribute("color", new THREE.BufferAttribute(kerbColors, 3));
  (kerb.material as THREE.MeshBasicMaterial).vertexColors = true;
  const asphalt = ribbon(samples, 0x1d2940);
  const edgeL = ribbon(samples, C.paper);
  const edgeR = ribbon(samples, C.paper);
  world.add(kerb, asphalt, edgeL, edgeR);

  // Raised track bed so the circuit reads as a 3D object.
  const wallA = ribbon(samples, 0x0a0f1a);
  const wallB = ribbon(samples, 0x0a0f1a);
  const shadowStrip = ribbon(samples, 0x070b13);
  (shadowStrip.material as THREE.MeshBasicMaterial).transparent = true;
  (shadowStrip.material as THREE.MeshBasicMaterial).opacity = 0.55;
  (shadowStrip.material as THREE.MeshBasicMaterial).depthWrite = false;
  world.add(wallA, wallB, shadowStrip);

  // Links between corners and marshal posts.
  const linkGeo = new THREE.BufferGeometry();
  const linkPos = new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3);
  linkPos.setUsage(THREE.DynamicDrawUsage);
  linkGeo.setAttribute("position", linkPos);
  const links = new THREE.LineSegments(
    linkGeo,
    new THREE.LineBasicMaterial({ color: C.dim, transparent: true, opacity: 0.22, toneMapped: false, depthWrite: false }),
  );
  links.frustumCulled = false;
  const hotGeo = new THREE.BufferGeometry();
  const hotPos = new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3);
  hotPos.setUsage(THREE.DynamicDrawUsage);
  hotGeo.setAttribute("position", hotPos);
  const hot = new THREE.LineSegments(
    hotGeo,
    new THREE.LineBasicMaterial({ color: 0xa48be0, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false }),
  );
  hot.frustumCulled = false;
  world.add(links, hot);

  // Corner markers and marshal posts, instanced.
  const posts = nodes.length - cornerCount;
  const lambert = () => new THREE.MeshLambertMaterial({ color: 0xffffff, toneMapped: false });
  const cornerMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.36, 0.18, low ? 12 : 24), lambert(), cornerCount);
  const postMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 8), lambert(), posts);
  const flagMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.26, 0.04), lambert(), posts);
  const baseMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 12), lambert(), posts);
  for (const m of [cornerMesh, postMesh, flagMesh, baseMesh]) {
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    world.add(m);
  }

  scene.add(new THREE.HemisphereLight(0xf2ecdf, 0x1a2236, 1.3));
  const sun = new THREE.DirectionalLight(0xffffff, 1.1);
  sun.position.set(-4, 10, 6);
  scene.add(sun);

  // Lapping car.
  const car = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.12, 0.5),
    new THREE.MeshLambertMaterial({ color: C.signal, toneMapped: false }),
  );
  body.position.y = 0.1;
  const nose = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.16),
    new THREE.MeshLambertMaterial({ color: C.paper, toneMapped: false }),
  );
  nose.position.set(0, 0.18, -0.04);
  car.add(body, nose);
  world.add(car);

  // Start line.
  const start = new THREE.Mesh(
    new THREE.PlaneGeometry(HALF_W * 2, 0.12),
    new THREE.MeshBasicMaterial({ color: C.paper, toneMapped: false }),
  );
  start.rotation.x = -Math.PI / 2;
  const startHolder = new THREE.Group();
  startHolder.add(start);
  world.add(startHolder);

  let dragged = -1;
  let active = -1;
  let moving = true;
  let lap = 0.1;
  let w = 1;
  let h = 1;
  let upright = false;
  const tmpColor = new THREE.Color();

  const place = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, s = 1) => {
    m4.makeScale(s, s, s).setPosition(x, y, z);
    mesh.setMatrixAt(i, m4);
  };

  const linked = (i: number) =>
    active >= 0 && (i === active || edges.some(([a, b]) => (a === active && b === i) || (b === active && a === i)));

  const paint = () => {
    nodes.forEach((n, i) => {
      const on = i === active;
      const near = linked(i);
      if (n.kind === "project") {
        cornerMesh.setColorAt(i, tmpColor.setHex(on ? C.signal : near ? C.timing : C.paper));
      } else {
        const j = i - cornerCount;
        postMesh.setColorAt(j, tmpColor.setHex(C.dim));
        baseMesh.setColorAt(j, tmpColor.setHex(on ? C.signal : near ? C.timing : C.hairline));
        flagMesh.setColorAt(j, tmpColor.setHex(on ? C.signal : near ? C.timing : C.paper));
      }
    });
    for (const m of [cornerMesh, postMesh, flagMesh, baseMesh]) m.instanceColor!.needsUpdate = true;
  };

  const layout = () => {
    let cx = 0;
    let cz = 0;
    for (let i = 0; i < cornerCount; i++) {
      corners[i * 2].x = nodes[i].x * sx;
      corners[i * 2].z = nodes[i].z * sz;
      cx += corners[i * 2].x / cornerCount;
      cz += corners[i * 2].z / cornerCount;
    }
    for (let i = 0; i < cornerCount; i++) {
      const a = corners[i * 2];
      const b = corners[((i + 1) % cornerCount) * 2];
      const m = corners[i * 2 + 1];
      const mx = (a.x + b.x) / 2;
      const mz = (a.z + b.z) / 2;
      const bend = BENDS[i % BENDS.length];
      m.x = mx + (mx - cx) * bend;
      m.z = mz + (mz - cz) * bend;
    }
    sampleLoop(corners, loop);
    computeNormals(loop);
    const out = HALF_W + KERB_W;
    writeRibbon(wallA, loop, -out, -out, 0, -0.22);
    writeRibbon(wallB, loop, out, out, 0, -0.22);
    writeRibbon(shadowStrip, loop, -out - 0.25, out + 0.25, -0.55);
    writeRibbon(kerb, loop, -HALF_W - KERB_W, HALF_W + KERB_W, 0);
    writeRibbon(asphalt, loop, -HALF_W, HALF_W, 0.01);
    writeRibbon(edgeL, loop, -HALF_W + 0.03, -HALF_W + 0.06, 0.02);
    writeRibbon(edgeR, loop, HALF_W - 0.06, HALF_W - 0.03, 0.02);

    const s0 = Math.floor(samples / cornerCount / 2);
    const s1 = (s0 + 1) % samples;
    startHolder.position.set(loop[s0 * 2], 0.03, loop[s0 * 2 + 1]);
    startHolder.rotation.y = Math.atan2(loop[s1 * 2] - loop[s0 * 2], loop[s1 * 2 + 1] - loop[s0 * 2 + 1]);

    nodes.forEach((n, i) => {
      const lift = i === dragged ? 1.25 : 1;
      const x = n.x * sx;
      const z = n.z * sz;
      if (n.kind === "project") place(cornerMesh, i, x, 0.1, z, lift);
      else {
        const j = i - cornerCount;
        place(baseMesh, j, x, 0.04, z, lift);
        place(postMesh, j, x, 0.45, z, lift);
        place(flagMesh, j, x + 0.2, 0.76, z, lift);
      }
    });
    for (const m of [cornerMesh, postMesh, flagMesh, baseMesh]) m.instanceMatrix.needsUpdate = true;

    let hotCount = 0;
    edges.forEach(([a, b], e) => {
      const A = nodes[a];
      const B = nodes[b];
      linkPos.setXYZ(e * 2, A.x * sx, 0.05, A.z * sz);
      linkPos.setXYZ(e * 2 + 1, B.x * sx, 0.05, B.z * sz);
      if (a === active || b === active) {
        hotPos.setXYZ(hotCount * 2, A.x * sx, 0.08, A.z * sz);
        hotPos.setXYZ(hotCount * 2 + 1, B.x * sx, 0.08, B.z * sz);
        hotCount++;
      }
    });
    linkPos.needsUpdate = true;
    hotPos.needsUpdate = true;
    hotGeo.setDrawRange(0, hotCount * 2);
  };

  const placeCar = () => {
    const f = lap * samples;
    const i = Math.floor(f) % samples;
    const j = (i + 1) % samples;
    const t = f - Math.floor(f);
    const x = loop[i * 2] + (loop[j * 2] - loop[i * 2]) * t;
    const z = loop[i * 2 + 1] + (loop[j * 2 + 1] - loop[i * 2 + 1]) * t;
    car.position.set(x, 0.02, z);
    car.rotation.y = Math.atan2(loop[j * 2] - loop[i * 2], loop[j * 2 + 1] - loop[i * 2 + 1]);
  };

  const viewDir = new THREE.Vector3(0, 1.6, 0.75).normalize();
  const proj = new THREE.Vector3();
  const resize = (nw: number, nh: number) => {
    w = nw;
    h = nh;
    upright = nh > nw * 0.95;
    world.rotation.y = upright ? Math.PI / 2 : 0;
    world.updateMatrixWorld(true);
    sz = upright ? 1.15 : 1;
    sx = upright ? Math.min(1, ((nh / nw) * BOUNDS.z * sz * 1.3) / BOUNDS.x) : 1;
    viewDir.set(0, upright ? 2.4 : 1.6, upright ? 0.5 : 0.75).normalize();
    layout();
    const bx = BOUNDS.x * sx;
    const bz = BOUNDS.z * sz;
    const ex = (upright ? bz : bx) + (upright ? -0.3 : 0.5);
    const ez = (upright ? bx : bz) + (upright ? 0 : 0.5);
    const pts = [
      [-ex, 0, -ez], [ex, 0, -ez], [-ex, 0, ez], [ex, 0, ez],
    ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    camera.updateProjectionMatrix();
    let dist = 6;
    for (let k = 0; k < 40; k++) {
      camera.position.copy(viewDir).multiplyScalar(dist);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      let worst = 0;
      for (const p of pts) {
        proj.copy(p).project(camera);
        worst = Math.max(worst, Math.abs(proj.x), Math.abs(proj.y));
      }
      if (worst <= 0.98) break;
      dist *= 1 + (worst - 0.98) * 0.7 + 0.005;
    }
    measure();
  };

  // Cached label sizes keep per-frame DOM work write-only.
  let sizes: [number, number][] = [];
  const measure = () => {
    sizes = labels().map((l) => (l ? [l.offsetWidth, l.offsetHeight] : [0, 0]));
  };

  const syncLabels = () => {
    const ls = labels();
    for (let i = 0; i < nodes.length; i++) {
      const l = ls[i];
      if (!l) continue;
      const n = nodes[i];
      proj.set(n.x * sx, n.kind === "project" ? 0.2 : 0.95, n.z * sz);
      world.localToWorld(proj).project(camera);
      const [lw, lh] = sizes[i] ?? [0, 0];
      const x = (proj.x * 0.5 + 0.5) * w;
      const y = (-proj.y * 0.5 + 0.5) * h;
      const left = Math.max(4, Math.min(w - lw - 4, x - lw / 2));
      const top = Math.max(4, Math.min(h - lh - 4, y - lh - 6));
      l.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      if (l.style.visibility !== "visible") l.style.visibility = "visible";
    }
  };

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  let rect: DOMRect | null = null;
  let offX = 0;
  let offZ = 0;
  const toGround = (cx: number, cy: number) => {
    if (!rect) return null;
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(ground, hit)) return null;
    world.worldToLocal(hit);
    hit.x /= sx;
    hit.z /= sz;
    return hit;
  };

  document.fonts?.ready.then(() => {
    measure();
    stage.invalidate();
  });

  paint();
  layout();
  placeCar();

  const remove = stage.add({
    el,
    scene,
    camera,
    resize,
    update: (dt) => {
      if (moving || dragged >= 0) {
        const motion = stepCircuit(nodes, edges, dragged, dt || 1 / 60);
        layout();
        moving = motion > 0.0005;
        if (moving && stage.still) stage.invalidate();
      }
      if (dt > 0) {
        lap = (lap + dt / 14) % 1;
        chart.rotation.y += dt * 0.01;
      }
      placeCar();
    },
    after: syncLabels,
  });

  return {
    nodes,
    beginDrag(i, cx, cy) {
      rect = el.getBoundingClientRect();
      dragged = i;
      const p = toGround(cx, cy);
      offX = p ? nodes[i].x - p.x : 0;
      offZ = p ? nodes[i].z - p.z : 0;
      moving = true;
      stage.invalidate();
    },
    drag(cx, cy) {
      if (dragged < 0) return;
      const p = toGround(cx, cy);
      if (!p) return;
      moveNode(nodes, edges, dragged, p.x + offX, p.z + offZ);
      moving = true;
      stage.invalidate();
    },
    endDrag() {
      dragged = -1;
      moving = true;
      stage.invalidate();
    },
    nudge(i, dx, dz) {
      const [wx, wz] = upright ? [-dz, dx] : [dx, dz];
      moveNode(nodes, edges, i, nodes[i].x + wx, nodes[i].z + wz);
      for (let k = 0; k < 20; k++) stepCircuit(nodes, edges, i, 1 / 60);
      moving = true;
      stage.invalidate();
    },
    reset(fresh) {
      fresh.forEach((f, i) => Object.assign(nodes[i], f));
      moving = true;
      stage.invalidate();
    },
    setActive(i) {
      active = i;
      paint();
      layout();
      stage.invalidate();
    },
    dispose() {
      remove();
      disposeScene(scene);
    },
  };
}
