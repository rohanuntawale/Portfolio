import * as THREE from "three";
import { glow, matte, part, type Sculpture } from "./kit";

/**
 * A routing core feeds requests into account towers. Each tower has a quota
 * gauge; when one is full, traffic moves to the next.
 */
export function qwenGate(color: number): Sculpture {
  const g = new THREE.Group();
  const dark = matte(0x23264a);
  const main = matte(color, 0.4);
  const glass = new THREE.MeshLambertMaterial({ color: 0xcff8f0, transparent: true, opacity: 0.18, depthWrite: false });

  part(g, new THREE.CylinderGeometry(3.0, 3.1, 0.08, 40), dark, 0, 0.04);
  part(g, new THREE.RingGeometry(1.2, 1.28, 48), glow(color), 0, 0.09).rotation.x = -Math.PI / 2;
  part(g, new THREE.CylinderGeometry(0.7, 0.95, 0.5, 6), dark, 0, 0.25);
  part(g, new THREE.CylinderGeometry(0.18, 0.3, 1.6, 6), dark, 0, 1.3);
  const core = part(g, new THREE.OctahedronGeometry(0.55, 0), main, 0, 2.6);
  const cage = part(g, new THREE.TorusGeometry(0.85, 0.04, 6, 48), glow(0xfff4e6), 0, 2.6);
  const cage2 = part(g, new THREE.TorusGeometry(1.0, 0.03, 6, 48), glow(color), 0, 2.6);

  const N = 5;
  const towers = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const x = Math.cos(a) * 2.3;
    const z = Math.sin(a) * 2.3;
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    g.add(t);
    t.rotation.y = -a + Math.PI / 2;
    part(t, new THREE.BoxGeometry(0.9, 0.2, 0.9), dark, 0, 0.1);
    part(t, new THREE.BoxGeometry(0.72, 2.2, 0.72), glass, 0, 1.3);
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part(t, new THREE.BoxGeometry(0.06, 2.2, 0.06), dark, cx * 0.36, 1.3, cz * 0.36);
    // Quota shown as stacked blocks.
    const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, 0.15, 0.56), glow(0xffffff), 10);
    blocks.frustumCulled = false;
    t.add(blocks);
    const cap = part(t, new THREE.BoxGeometry(0.84, 0.14, 0.84), dark, 0, 2.45);
    const led = part(t, new THREE.IcosahedronGeometry(0.1, 1), glow(color), 0, 2.65);
    // Limit line.
    part(t, new THREE.BoxGeometry(0.8, 0.03, 0.8), glow(0xff7a59, 0.8), 0, 2.25);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 2.6, 0), new THREE.Vector3(x * 0.6, 3.8, z * 0.6), new THREE.Vector3(x, 2.6, z));
    const linkMat = glow(color, 0.3);
    part(g, new THREE.TubeGeometry(curve, 16, 0.025, 4), linkMat);
    return { blocks, led, cap, curve, linkMat };
  });

  // Queue of waiting requests spiralling up to the core.
  const Q = 10;
  const queue = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), glow(0xffc857), Q);
  queue.frustumCulled = false;
  g.add(queue);
  const packets = Array.from({ length: 4 }, () => part(g, new THREE.IcosahedronGeometry(0.11, 1), glow(0xfff4e6)));

  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  const ok = new THREE.Color(color);
  const full = new THREE.Color(0xff7a59);
  const SLOT = 2.2;
  const update = (t: number) => {
    core.rotation.y = t * 1.2;
    core.position.y = 2.6 + Math.sin(t * 1.5) * 0.1;
    cage.rotation.set(t * 0.8, t * 0.5, 0);
    cage2.rotation.set(-t * 0.6, 0, t * 0.7);
    const slot = Math.floor(t / SLOT);
    const active = (slot * 2) % N;
    const k = (t % SLOT) / SLOT;
    towers.forEach((tw, i) => {
      // Deterministic fill level: rises while served, drains afterwards.
      let since = Infinity;
      for (let s = 0; s < N; s++) if ((((slot - s) * 2) % N + N) % N === i) { since = s + k; break; }
      const level = since < 1 ? 0.15 + since * 0.8 : Math.max(0.15, 0.95 - (since - 1) * 0.2);
      c.copy(ok).lerp(full, THREE.MathUtils.smoothstep(level, 0.6, 0.95));
      for (let b = 0; b < 10; b++) {
        const on = b / 10 < level;
        tw.blocks.setMatrixAt(b, m.makeScale(on ? 1 : 0.001, 1, on ? 1 : 0.001).setPosition(0, 0.32 + b * 0.19, 0));
        tw.blocks.setColorAt(b, c);
      }
      tw.blocks.instanceMatrix.needsUpdate = true;
      tw.blocks.instanceColor!.needsUpdate = true;
      (tw.led.material as THREE.MeshBasicMaterial).color.copy(c);
      tw.linkMat.opacity = i === active ? 0.9 : 0.15;
    });
    packets.forEach((p, i) => {
      const u = (t * 1.4 + i / packets.length) % 1;
      towers[active].curve.getPoint(u, p.position);
    });
    for (let i = 0; i < Q; i++) {
      const u = (t * 0.25 + i / Q) % 1;
      const a = u * Math.PI * 4;
      const r = 1.1 - u * 0.8;
      m.makeRotationY(t + i).setPosition(Math.cos(a) * r, 0.6 + u * 1.9, Math.sin(a) * r);
      queue.setMatrixAt(i, m);
    }
    queue.instanceMatrix.needsUpdate = true;
    g.rotation.y = t * 0.12;
  };
  update(0);
  return { obj: g, update };
}
