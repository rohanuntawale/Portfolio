import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "../palette";
import { glow, merge, part, type Sculpture } from "./kit";

function hash(x: number, y: number, z: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let xf = x - xi, yf = y - yi, zf = z - zi;
  xf = xf * xf * (3 - 2 * xf);
  yf = yf * yf * (3 - 2 * yf);
  zf = zf * zf * (3 - 2 * zf);
  const l = THREE.MathUtils.lerp;
  return l(
    l(l(hash(xi, yi, zi), hash(xi + 1, yi, zi), xf), l(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), xf), yf),
    l(l(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), xf), l(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), xf), yf),
    zf,
  );
}

/** Shape of one hemisphere for a unit direction. x points outward for side = 1. */
function hemiPoint(dir: THREE.Vector3, side: number, out: THREE.Vector3) {
  let x = dir.x, y = dir.y, z = dir.z;
  // Flatten the inner face against the midline.
  if (x < 0) x *= 0.18;
  // Flatten the underside and drop the temporal lobe.
  if (y < -0.3) y = -0.3 + (y + 0.3) * 0.55;
  const temporal = Math.exp(-((z - 0.15) ** 2) / 0.12 - ((y + 0.4) ** 2) / 0.08) * Math.max(0, x);
  y -= temporal * 0.35;
  x += temporal * 0.15;
  // Taper the front and back.
  const taper = 1 - 0.18 * Math.abs(z);
  return out.set(side * (0.04 + x * 1.05 * taper), y * 1.15 * taper, z * 1.6);
}

function fold(p: THREE.Vector3, side: number) {
  const o = side * 7.3;
  const wx = noise3(p.x * 1.6 + o, p.y * 1.6, p.z * 1.6) - 0.5;
  const wy = noise3(p.x * 1.6 + 3, p.y * 1.6 + o, p.z * 1.6) - 0.5;
  const wz = noise3(p.x * 1.6, p.y * 1.6 + 5, p.z * 1.6 + o) - 0.5;
  const n = noise3(p.x * 4.2 + wx * 2.6 + o, p.y * 4.2 + wy * 2.6, p.z * 4.2 + wz * 2.6);
  // Ridged: grooves where the noise crosses its midpoint.
  const r = Math.abs(n - 0.5) * 2;
  return THREE.MathUtils.smoothstep(r, 0.03, 0.28);
}

function hemisphere(side: number, detail: number) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const dir = new THREE.Vector3();
  const p = new THREE.Vector3();
  const centre = new THREE.Vector3(side * 0.4, 0.1, 0);
  const n = new THREE.Vector3();
  const ridge = new THREE.Color(0xd99a96);
  const groove = new THREE.Color(0x5e2634);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    dir.fromBufferAttribute(pos, i).normalize();
    hemiPoint(dir, side, p);
    const f = fold(p, side);
    n.subVectors(p, centre).normalize();
    const inner = dir.x < -0.2 ? 0.3 : 1;
    p.addScaledVector(n, (f - 0.6) * 0.16 * inner);
    pos.setXYZ(i, p.x, p.y, p.z);
    c.copy(groove).lerp(ridge, f).toArray(col, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  if (side < 0) {
    const idx = g.index!;
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i);
      idx.setX(i, idx.getX(i + 2));
      idx.setX(i + 2, a);
    }
  }
  g.computeVertexNormals();
  return g;
}

/** Point on the outer surface of a hemisphere, lifted slightly. */
function surface(dir: THREE.Vector3, side: number, lift: number) {
  const d = dir.clone().normalize();
  const p = hemiPoint(d, side, new THREE.Vector3());
  const n = p.clone().sub(new THREE.Vector3(side * 0.4, 0.1, 0)).normalize();
  return p.addScaledVector(n, (fold(p, side) - 0.6) * 0.16 * 0.8 + 0.03 + lift);
}

function vessels(side: number, seed: number, count: number, low: boolean) {
  const rand = seeded(seed);
  const geos: THREE.BufferGeometry[] = [];
  const branch = (start: THREE.Vector3, heading: THREE.Vector3, len: number, r: number, depth: number) => {
    const pts: THREE.Vector3[] = [];
    const cur = start.clone().normalize();
    const h = heading.clone();
    const steps = low ? 6 : depth > 1 ? 10 : 5;
    for (let i = 0; i <= steps; i++) {
      pts.push(surface(cur, side, r * 0.6));
      h.x += (rand() - 0.5) * 0.7;
      h.y += (rand() - 0.5) * 0.7;
      h.z += (rand() - 0.5) * 0.7;
      h.addScaledVector(cur, -h.dot(cur)).normalize();
      cur.addScaledVector(h, len / steps).normalize();
      cur.x = Math.max(0.12, cur.x);
      cur.y = Math.max(-0.45, cur.y);
      if (depth > 0 && i > 1 && i < steps && rand() < (low ? 0.35 : 0.18)) {
        const side2 = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).add(h.clone().multiplyScalar(0.6));
        branch(cur, side2, len * 0.6, r * 0.6, depth - 1);
      }
    }
    geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), steps + 2, r, low ? 3 : 4));
  };
  for (let i = 0; i < count; i++) {
    const z = -0.7 + (i / Math.max(1, count - 1)) * 1.4 + (rand() - 0.5) * 0.2;
    branch(new THREE.Vector3(0.7, -0.35, z), new THREE.Vector3(-0.3, 1, (rand() - 0.5) * 0.6), 1.7, 0.02, low ? 1 : 3);
  }
  return merge(geos);
}

function cerebellum(low: boolean) {
  const g = new THREE.SphereGeometry(1, low ? 24 : 48, low ? 24 : 64);
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const a = new THREE.Color(0xc98a8c);
  const b = new THREE.Color(0x6e3442);
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const s = Math.sin(v.y * 40 + v.x * 2) * 0.5 + 0.5;
    const k = 1 + (s - 0.5) * 0.05;
    const notch = 1 - 0.25 * Math.exp(-(v.x * v.x) / 0.02);
    pos.setXYZ(i, v.x * 0.85 * k, v.y * 0.42 * k * notch, v.z * 0.55 * k * notch);
    c.copy(b).lerp(a, s).toArray(col, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** An anatomical brain with folds, vessels, cerebellum and brainstem inside a wire shell. */
export function secondbrain(color: number, low: boolean): Sculpture {
  const g = new THREE.Group();
  const brain = new THREE.Group();
  brain.position.y = 2.5;
  g.add(brain);
  const tissue = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0, emissive: 0x2a0e12, emissiveIntensity: 0.5 });
  tissue.userData.env = 0.35;
  const artery = new THREE.MeshStandardMaterial({ color: 0xd0182a, roughness: 0.25, emissive: 0x700010, emissiveIntensity: 0.6 });
  const vein = new THREE.MeshStandardMaterial({ color: 0x3d4fc0, roughness: 0.25, emissive: 0x18206a, emissiveIntensity: 0.6 });
  for (const side of [1, -1]) {
    brain.add(new THREE.Mesh(hemisphere(side, low ? 16 : 30), tissue));
    brain.add(new THREE.Mesh(vessels(side, 11 + side, low ? 3 : 6, low), artery));
    brain.add(new THREE.Mesh(vessels(side, 31 + side, low ? 2 : 4, low), vein));
  }
  part(brain, cerebellum(low), tissue, 0, -0.62, -0.75).rotation.x = 0.25;
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xd9a0a0, roughness: 0.5, emissive: 0x3a1418, emissiveIntensity: 0.6 });
  part(brain, new THREE.CylinderGeometry(0.2, 0.13, 0.9, 14), stemMat, 0, -0.85, -0.25).rotation.x = -0.25;
  part(brain, new THREE.SphereGeometry(0.28, 14, 10), stemMat, 0, -0.6, -0.1).scale.set(1, 0.8, 1);
  brain.scale.setScalar(1.15);

  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.35, 1)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }),
  );
  shell.position.y = 2.5;
  g.add(shell);

  // Notes orbiting the brain.
  const noteMat = new THREE.MeshLambertMaterial({ color: 0xfff4e6, emissive: 0xfff4e6, emissiveIntensity: 0.2 });
  const pages = Array.from({ length: 6 }, () => part(g, new THREE.BoxGeometry(0.5, 0.65, 0.05), noteMat));
  const spark = Array.from({ length: 6 }, () => part(g, new THREE.IcosahedronGeometry(0.06, 0), glow(color)));
  const centre = new THREE.Vector3(0, 2.5, 0);

  const update = (t: number) => {
    brain.rotation.y = t * 0.3;
    brain.position.y = 2.5 + Math.sin(t) * 0.12;
    shell.rotation.set(t * 0.15, -t * 0.2, 0);
    pages.forEach((p, i) => {
      const a = t * 0.4 + (i / 6) * Math.PI * 2;
      p.position.set(Math.cos(a) * 3.2, 2.5 + Math.sin(a * 2) * 0.6, Math.sin(a) * 3.2);
      p.rotation.y = -a;
      spark[i].position.lerpVectors(p.position, centre, (t * 0.5 + i / 6) % 1);
    });
  };
  update(0);
  return { obj: g, update };
}
