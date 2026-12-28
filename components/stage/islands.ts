import * as THREE from "three";
import type { ProjectId } from "@/data/projects";
import { ISLAND_COLORS, noise, seeded } from "./palette";

const lambert = (color: number, emissive = 0) =>
  new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: emissive ? color : 0x000000, emissiveIntensity: emissive });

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
}

function sculpture(id: ProjectId, color: number): { obj: THREE.Object3D; update: (t: number) => void } {
  const g = new THREE.Group();
  const main = lambert(color, 0.35);
  const light = lambert(0xfff4e6, 0.15);
  const dark = lambert(0x23264a);
  let update = (t: number) => {
    g.rotation.y = t * 0.3;
  };
  switch (id) {
    case "vannikawachh": {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, 4, 8), dark);
      pole.position.y = 2;
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), main);
      head.position.y = 4.2;
      g.add(pole, head);
      const rings = [0, 1, 2].map(() => {
        const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 40), new THREE.MeshBasicMaterial({ color, transparent: true }));
        r.position.y = 4.2;
        r.rotation.x = Math.PI / 2;
        g.add(r);
        return r;
      });
      update = (t) => {
        rings.forEach((r, i) => {
          const u = (t * 0.4 + i / 3) % 1;
          r.scale.setScalar(0.6 + u * 2.6);
          (r.material as THREE.MeshBasicMaterial).opacity = 1 - u;
        });
      };
      break;
    }
    case "qwen-gate": {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2, 0.25, 8, 32, Math.PI), main);
      arch.position.y = 1.5;
      g.add(arch);
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.5, 8), main);
        leg.position.set(s * 2, 0.75, 0);
        g.add(leg);
      }
      const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), light, 12);
      cubes.frustumCulled = false;
      g.add(cubes);
      const m = new THREE.Matrix4();
      update = (t) => {
        for (let i = 0; i < 12; i++) {
          const u = (t * 0.25 + i / 12) % 1;
          const lane = (i % 3) - 1;
          m.makeTranslation(lane * 0.9 * (u > 0.5 ? 1 + (u - 0.5) * 2 : 1), 1 + Math.sin(u * Math.PI) * 0.8, -3 + u * 6);
          cubes.setMatrixAt(i, m);
        }
        cubes.instanceMatrix.needsUpdate = true;
        g.rotation.y = Math.sin(t * 0.3) * 0.5;
      };
      break;
    }
    case "speaktwin": {
      const n = 24;
      const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 1, 0.22), main, n);
      bars.frustumCulled = false;
      g.add(bars);
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), light);
      core.position.y = 1.6;
      g.add(core);
      const m = new THREE.Matrix4();
      update = (t) => {
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const h = 0.6 + Math.abs(Math.sin(t * 2 + i * 0.7) * Math.sin(t * 1.3 + i)) * 2.6;
          m.makeScale(1, h, 1).setPosition(Math.cos(a) * 2, h / 2, Math.sin(a) * 2);
          bars.setMatrixAt(i, m);
        }
        bars.instanceMatrix.needsUpdate = true;
        g.rotation.y = t * 0.2;
      };
      break;
    }
    case "secondbrain": {
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 1), main);
      core.position.y = 2.4;
      g.add(core);
      const shell = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.1, 1)),
        new THREE.LineBasicMaterial({ color: 0xfff4e6, transparent: true, opacity: 0.5 }),
      );
      shell.position.y = 2.4;
      g.add(shell);
      const pages = Array.from({ length: 6 }, (_, i) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.06), light);
        g.add(p);
        return p;
      });
      update = (t) => {
        shell.rotation.set(t * 0.2, t * 0.3, 0);
        core.position.y = 2.4 + Math.sin(t) * 0.15;
        pages.forEach((p, i) => {
          const a = t * 0.5 + (i / 6) * Math.PI * 2;
          p.position.set(Math.cos(a) * 2.8, 2.4 + Math.sin(a * 2) * 0.6, Math.sin(a) * 2.8);
          p.rotation.y = -a;
        });
      };
      break;
    }
    case "autopilot": {
      const grid = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.1, 0.5), dark, 49);
      const m = new THREE.Matrix4();
      for (let i = 0; i < 49; i++) {
        m.makeTranslation(((i % 7) - 3) * 0.6, 0.1, (Math.floor(i / 7) - 3) * 0.6);
        grid.setMatrixAt(i, m);
      }
      g.add(grid);
      const path = [0, 1, 2, 9, 16, 17, 18, 25, 32, 33, 34, 41, 48];
      const route = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.14, 0.5), main, path.length);
      path.forEach((c, i) => {
        m.makeTranslation(((c % 7) - 3) * 0.6, 0.14, (Math.floor(c / 7) - 3) * 0.6);
        route.setMatrixAt(i, m);
      });
      g.add(route);
      const car = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.5), light);
      g.add(car);
      const blocks = [10, 24, 30, 40].map((c) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.45), lambert(0xff7a59, 0.3));
        b.position.set(((c % 7) - 3) * 0.6, 0.5, (Math.floor(c / 7) - 3) * 0.6);
        g.add(b);
        return b;
      });
      update = (t) => {
        const f = (t * 2) % (path.length - 1);
        const i = Math.floor(f);
        const a = path[i];
        const b = path[i + 1];
        const u = f - i;
        car.position.set(
          THREE.MathUtils.lerp((a % 7) - 3, (b % 7) - 3, u) * 0.6,
          0.4,
          THREE.MathUtils.lerp(Math.floor(a / 7) - 3, Math.floor(b / 7) - 3, u) * 0.6,
        );
        blocks.forEach((bl, k) => (bl.position.y = 0.5 + Math.sin(t * 2 + k) * 0.1));
        g.rotation.y = t * 0.15;
      };
      break;
    }
  }
  return { obj: g, update };
}

export function buildIsland(id: ProjectId, index: number, at: [number, number, number], low: boolean): Island {
  const color = ISLAND_COLORS[index % ISLAND_COLORS.length];
  const group = new THREE.Group();
  group.add(rock(index * 7, 4.2));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.2, 0.5, 9), lambert(0x4c9a72));
  top.position.y = 0.2;
  group.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.08, 6, 48), new THREE.MeshBasicMaterial({ color }));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.45;
  group.add(rim);

  const rand = seeded(index + 1);
  const treeGeo = new THREE.ConeGeometry(0.35, 1.1, 6);
  treeGeo.translate(0, 0.55, 0);
  const trees = new THREE.InstancedMesh(treeGeo, lambert(0x2f6e55), low ? 4 : 7);
  const m = new THREE.Matrix4();
  for (let i = 0; i < trees.count; i++) {
    const a = (i / trees.count) * Math.PI * 2 + rand();
    const s = 0.6 + rand() * 0.5;
    m.makeScale(s, s, s).setPosition(Math.cos(a) * 3.5, 0.4, Math.sin(a) * 3.5);
    trees.setMatrixAt(i, m);
  }
  group.add(trees);

  const s = sculpture(id, color);
  s.obj.position.y = 0.45;
  s.obj.scale.setScalar(1.25);
  group.add(s.obj);

  const orbit = new THREE.Mesh(new THREE.TorusGeometry(6, 0.03, 4, 80), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 }));
  orbit.rotation.x = Math.PI / 2.4;
  group.add(orbit);

  group.position.set(...at);
  return {
    group,
    update: (t) => {
      s.update(t);
      orbit.rotation.z = t * 0.2;
      group.position.y = at[1] + Math.sin(t * 0.8 + index) * 0.35;
    },
  };
}
