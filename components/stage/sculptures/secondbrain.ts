import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { glow, panel, part, type Sculpture } from "./kit";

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
const ss = THREE.MathUtils.smoothstep;
const bump = (d: number, w: number) => Math.exp(-(d * d) / (w * w));

/**
 * One cerebral hemisphere. +z is the front, +x is outward before mirroring.
 * Returns the surface point and how deep the major fissures cut there.
 */
function hemiPoint(d: THREE.Vector3, out: THREE.Vector3) {
  const { x, y, z } = d;
  // Medial wall sits flat against the midline.
  let px = x < 0 ? x * 0.12 : x * 0.9;
  let py = y * 1.05;
  let pz = z * 1.4;
  // Rounded underside, with the frontal lobe sitting higher than the back.
  if (py < -0.25) py = -0.25 + (py + 0.25) * 0.45;
  py += ss(z, 0.2, 1) * 0.12 * (1 - ss(y, -0.2, 0.6));
  // Temporal lobe bulges down and forward on the outer side.
  const temporal = bump(z - 0.05, 0.38) * bump(y + 0.45, 0.35) * ss(x, 0.1, 0.7);
  py -= temporal * 0.32;
  px += temporal * 0.08;
  pz += temporal * 0.08;
  // Narrower poles.
  const taper = 1 - 0.15 * Math.pow(Math.abs(z), 3);
  px *= taper;
  py *= 1 - 0.12 * Math.abs(z);
  // Occipital lobe tucks in above the cerebellum.
  py += ss(-z, 0.4, 1) * 0.15 * (1 - ss(y, -0.3, 0.4));

  // Lateral (Sylvian) fissure above the temporal lobe.
  const sylvianLine = -0.18 - z * 0.35;
  const sylvian = bump(y - sylvianLine, 0.07) * ss(x, 0.3, 0.7) * ss(z, -0.55, -0.3) * (1 - ss(z, 0.45, 0.65));
  // Central sulcus running down from the top.
  const central = bump(z - (0.05 - (1 - y) * 0.25), 0.05) * ss(y, -0.05, 0.3) * ss(x, -0.1, 0.3);
  out.set(px, py, pz);
  return Math.max(sylvian, central * 0.8);
}

function gyri(p: THREE.Vector3, seed: number) {
  const wx = noise3(p.x * 1.3 + seed, p.y * 1.3, p.z * 1.3) - 0.5;
  const wy = noise3(p.x * 1.3 + 3.1, p.y * 1.3 + seed, p.z * 1.3) - 0.5;
  const wz = noise3(p.x * 1.3, p.y * 1.3 + 5.7, p.z * 1.3 + seed) - 0.5;
  const n = noise3(p.x * 4.5 + wx * 3 + seed, p.y * 4.5 + wy * 3, p.z * 4.5 + wz * 3);
  const n2 = noise3(p.x * 7 + wy * 2 + seed + 11, p.y * 7 + wz * 2, p.z * 7 + wx * 2);
  return Math.min(ss(Math.abs(n - 0.5) * 2, 0.03, 0.25), 0.35 + 0.65 * ss(Math.abs(n2 - 0.5) * 2, 0.02, 0.2));
}

function hemisphere(side: number, detail: number) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const merged = mergeVertices(g);
  g.dispose();
  g = merged;
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const d = new THREE.Vector3();
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const centre = new THREE.Vector3(0.35, 0.05, 0);
  const ridge = new THREE.Color(0xe3aaa4);
  const groove = new THREE.Color(0x7a3a46);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    const fissure = hemiPoint(d, p);
    const f = gyri(p, side * 9.1) * (1 - fissure);
    n.subVectors(p, centre).normalize();
    const outer = ss(d.x, -0.3, 0.1);
    p.addScaledVector(n, ((f - 0.7) * 0.1 - fissure * 0.1) * outer);
    pos.setXYZ(i, side * (p.x + 0.05), p.y, p.z);
    c.copy(groove).lerp(ridge, 0.25 + 0.75 * f).toArray(col, i * 3);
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

function cerebellum(low: boolean) {
  const g = new THREE.SphereGeometry(1, low ? 24 : 48, low ? 24 : 56);
  const pos = g.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const a = new THREE.Color(0xd09a98);
  const b = new THREE.Color(0x7c3e4a);
  const c = new THREE.Color();
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const s = Math.sin(v.y * 34 + v.x * 1.5) * 0.5 + 0.5;
    const k = 1 + (s - 0.5) * 0.04;
    const notch = 1 - 0.3 * bump(v.x, 0.15);
    pos.setXYZ(i, v.x * 0.78 * k, v.y * 0.36 * k * notch, v.z * 0.48 * k * notch);
    c.copy(b).lerp(a, s).toArray(col, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

const NOTES = [
  ["# Meeting notes", "Action items"],
  ["# RAG ideas", "Hybrid search"],
  ["# Project log", "Next steps"],
  ["# Reading list", "Key takeaways"],
];

function noteCard([title, sub]: string[]) {
  const card = panel(0.95, 1.2, 192);
  const { ctx, canvas } = card;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#fff4e6";
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 16);
  ctx.fill();
  ctx.fillStyle = "#b48cff";
  ctx.fillRect(0, 0, w, 14);
  ctx.fillStyle = "#171a36";
  ctx.font = "bold 19px monospace";
  ctx.fillText(title, 14, 48, w - 28);
  ctx.fillStyle = "#5a5e88";
  ctx.font = "15px monospace";
  ctx.fillText(sub, 14, 74, w - 28);
  ctx.fillStyle = "#c9c3d8";
  for (let i = 0; i < 6; i++) ctx.fillRect(14, 98 + i * 20, (w - 28) * (i % 3 === 2 ? 0.6 : 1), 7);
  card.tex.needsUpdate = true;
  return card.mesh;
}

/** An anatomical brain inside a wire shell, with notes feeding into it. */
export function secondbrain(color: number, low: boolean): Sculpture {
  const g = new THREE.Group();
  const brain = new THREE.Group();
  brain.position.y = 2.5;
  g.add(brain);
  const tissue = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0, emissive: 0x2a0e12, emissiveIntensity: 0.45 });
  tissue.userData.env = 0.3;
  for (const side of [1, -1]) brain.add(new THREE.Mesh(hemisphere(side, low ? 18 : 36), tissue));
  part(brain, cerebellum(low), tissue, 0, -0.6, -0.62).rotation.x = 0.15;
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xd7a29e, roughness: 0.55, emissive: 0x2a0e12, emissiveIntensity: 0.45 });
  stemMat.userData.env = 0.3;
  part(brain, new THREE.SphereGeometry(0.24, 16, 12), stemMat, 0, -0.62, -0.18).scale.set(1, 0.9, 1.1);
  part(brain, new THREE.CylinderGeometry(0.16, 0.11, 0.7, 16), stemMat, 0, -0.92, -0.25).rotation.x = -0.15;
  brain.scale.setScalar(1.2);

  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.4, 1)),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3 }),
  );
  shell.position.y = 2.5;
  g.add(shell);

  const notes = NOTES.map((n) => {
    const card = noteCard(n);
    g.add(card);
    return card;
  });
  const sparks = notes.map(() => part(g, new THREE.IcosahedronGeometry(0.07, 1), glow(color)));
  const linkGeo = new THREE.BufferGeometry();
  const linkPos = new THREE.BufferAttribute(new Float32Array(notes.length * 6), 3);
  linkGeo.setAttribute("position", linkPos);
  const links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 }));
  links.frustumCulled = false;
  g.add(links);
  const centre = new THREE.Vector3(0, 2.5, 0);

  const update = (t: number) => {
    brain.rotation.y = 1.2 + Math.sin(t * 0.25) * 1.1;
    brain.position.y = 2.5 + Math.sin(t) * 0.1;
    shell.rotation.set(t * 0.12, -t * 0.15, 0);
    notes.forEach((card, i) => {
      const a = t * 0.3 + (i / notes.length) * Math.PI * 2;
      // Dip the front of the orbit so notes pass under the brain.
      card.position.set(Math.cos(a) * 3.3, 2.1 - Math.sin(a) * 1.2 + Math.sin(a * 2) * 0.2, Math.sin(a) * 3.0);
      // Keep each note facing the viewer.
      card.rotation.y = Math.sin(t + i) * 0.2;
      sparks[i].position.lerpVectors(card.position, centre, (t * 0.45 + i / notes.length) % 1);
      linkPos.setXYZ(i * 2, card.position.x, card.position.y, card.position.z);
      linkPos.setXYZ(i * 2 + 1, centre.x, centre.y, centre.z);
    });
    linkPos.needsUpdate = true;
  };
  update(0);
  return { obj: g, update };
}
