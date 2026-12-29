import * as THREE from "three";
import type { ProjectId } from "@/data/projects";
import { ISLAND_COLORS, noise, seeded } from "./palette";
import { autopilot } from "./sculptures/autopilot";
import { matte, type Sculpture } from "./sculptures/kit";
import { qwenGate } from "./sculptures/qwen-gate";
import { secondbrain } from "./sculptures/secondbrain";
import { speaktwin } from "./sculptures/speaktwin";
import { vannikawachh } from "./sculptures/vannikawachh";

function mergeIslandTree(parts: THREE.BufferGeometry[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  for (const part of parts) {
    const flat = part.index ? part.toNonIndexed() : part;
    const pos = flat.getAttribute("position");
    const nor = flat.getAttribute("normal");
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    }
    if (flat !== part) flat.dispose();
    part.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geo;
}

export function rock(seed: number, r: number) {
  const geo = new THREE.ConeGeometry(r, r * 1.6, 9, 3);
  geo.rotateX(Math.PI);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k = 1 + (noise(x * 0.8 + seed, z * 0.8 + y) - 0.5) * 0.35;
    pos.setXYZ(i, x * k, y, z * k);
  }
  geo.translate(0, -r * 0.8, 0);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x8a6a8e, emissive: 0x2a1c3a, flatShading: true }));
}

export interface Island {
  group: THREE.Group;
  update: (t: number) => void;
  flight?: ReturnType<typeof vannikawachh>;
}

function sculpture(id: ProjectId, color: number, low: boolean): Sculpture {
  switch (id) {
    case "vannikawachh":
      return vannikawachh(color);
    case "qwen-gate":
      return qwenGate(color);
    case "speaktwin":
      return speaktwin(color);
    case "secondbrain":
      return secondbrain(color, low);
    case "autopilot":
      return autopilot(color, low);
  }
}

export function buildIsland(id: ProjectId, index: number, at: [number, number, number], low: boolean): Island {
  const color = ISLAND_COLORS[index % ISLAND_COLORS.length];
  const group = new THREE.Group();
  group.position.set(...at);
  const s = sculpture(id, color, low);

  // Autopilot happens in open space, so it has no island.
  if (id === "autopilot") {
    group.add(s.obj);
    return { group, update: s.update };
  }

  group.add(rock(index * 7, 4.2));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.2, 0.5, 9), matte(0x4c9a72));
  top.position.y = 0.2;
  group.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.08, 6, 48), new THREE.MeshBasicMaterial({ color }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.45;
  group.add(rim);

  const rand = seeded(index + 1);
  const trunk = new THREE.CylinderGeometry(0.05, 0.07, 0.38, 5);
  trunk.translate(0, 0.19, 0);
  const crown = new THREE.ConeGeometry(0.28, 0.62, 6);
  crown.translate(0, 0.62, 0);
  const tip = new THREE.ConeGeometry(0.18, 0.42, 6);
  tip.translate(0, 0.95, 0);
  const treeGeo = mergeIslandTree([trunk, crown, tip]);
  const trees = new THREE.InstancedMesh(treeGeo, matte(0x2f6e55), low ? 4 : 7);
  const m = new THREE.Matrix4();
  // Face the sculpture toward the camera that visits this island.
  const facing = Math.atan2(at[0] > 0 ? -10 : 10, 14);
  for (let i = 0; i < trees.count; i++) {
    // Keep trees on the far side so they don't block the view.
    const a = facing + Math.PI + (i / (trees.count - 1) - 0.5) * 2.6 + rand() * 0.2;
    const k = 0.6 + rand() * 0.5;
    m.makeScale(k, k, k).setPosition(Math.sin(a) * 3.8, 0.4, Math.cos(a) * 3.8);
    trees.setMatrixAt(i, m);
  }
  group.add(trees);

  const holder = new THREE.Group();
  holder.position.y = 0.45;
  holder.rotation.y = facing;
  holder.scale.setScalar(1.15);
  holder.add(s.obj);
  group.add(holder);

  const orbit = new THREE.Mesh(new THREE.TorusGeometry(6, 0.03, 4, 80), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }));
  orbit.rotation.x = Math.PI / 2.4;
  group.add(orbit);

  return {
    group,
    flight: id === "vannikawachh" ? (s as ReturnType<typeof vannikawachh>) : undefined,
    update: (t) => {
      s.update(t);
      orbit.rotation.z = t * 0.2;
      group.position.y = at[1] + Math.sin(t * 0.8 + index) * 0.35;
    },
  };
}
