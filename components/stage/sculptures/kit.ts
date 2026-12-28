import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export interface Sculpture {
  obj: THREE.Object3D;
  update: (t: number) => void;
}

export const matte = (color: number, emissive = 0, flat = true) =>
  new THREE.MeshLambertMaterial({ color, flatShading: flat, emissive: emissive ? color : 0x000000, emissiveIntensity: emissive });

export const glow = (color: number, opacity = 1) =>
  new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

export function part(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** A canvas-backed panel that can be redrawn. */
export function panel(w: number, h: number, px = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = px;
  canvas.height = Math.round((px * h) / w);
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, side: THREE.DoubleSide }));
  return { canvas, ctx, tex, mesh };
}

export function merge(geos: THREE.BufferGeometry[]) {
  const flat = geos.map((g) => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
    return n;
  });
  const out = mergeGeometries(flat)!;
  for (const g of new Set([...geos, ...flat])) g.dispose();
  return out;
}

export const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
