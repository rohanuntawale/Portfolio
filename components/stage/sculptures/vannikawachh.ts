import * as THREE from "three";
import { buildDroneModel } from "@/components/drone/drone-model";
import { glow, matte, part, smooth, type Sculpture } from "./kit";

/** A sensing pole raises an alert and the response drone flies over to it. */
export function vannikawachh(color: number): Sculpture {
  const g = new THREE.Group();
  const dark = matte(0x2a2d52);
  const main = matte(color, 0.45);
  const light = matte(0xfff4e6, 0.1);

  // Sensing node on a pole.
  const pole = new THREE.Group();
  pole.position.set(-2.6, 0, -1.2);
  g.add(pole);
  part(pole, new THREE.CylinderGeometry(0.1, 0.16, 3.2, 8), dark, 0, 1.6);
  part(pole, new THREE.BoxGeometry(0.7, 0.5, 0.45), light, 0, 3.3);
  part(pole, new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), dark, 0, 3.3, 0.25).rotation.x = Math.PI / 2;
  part(pole, new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), dark, 0.25, 3.9);
  const beacon = part(pole, new THREE.IcosahedronGeometry(0.14, 1), glow(color), 0.25, 4.3);
  const rings = [0, 1, 2].map(() => {
    const r = part(pole, new THREE.TorusGeometry(1, 0.035, 6, 40), glow(color, 0.9), 0.25, 4.3);
    r.rotation.x = Math.PI / 2;
    return r;
  });

  // Landing pad.
  const home = new THREE.Vector3(1.7, 0, -0.2);
  part(g, new THREE.CylinderGeometry(1.15, 1.2, 0.12, 24), dark, home.x, 0.06, home.z);
  const h = part(g, new THREE.RingGeometry(0.85, 0.95, 32), glow(0x5ee0c8), home.x, 0.13, home.z);
  h.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) part(g, new THREE.BoxGeometry(0.1, 0.02, 0.8), glow(0xfff4e6), home.x + s * 0.25, 0.13, home.z);
  part(g, new THREE.BoxGeometry(0.5, 0.02, 0.1), glow(0xfff4e6), home.x, 0.13, home.z);

  // Incident marker the drone responds to.
  const site = new THREE.Vector3(-0.6, 0, 1.6);
  const target = part(g, new THREE.RingGeometry(0.45, 0.6, 32), glow(color, 0.9), site.x, 0.04, site.z);
  target.rotation.x = -Math.PI / 2;
  part(g, new THREE.CylinderGeometry(0.12, 0.2, 0.5, 8), main, site.x, 0.25, site.z);

  const drone = buildDroneModel();
  const craft = new THREE.Group();
  craft.rotation.order = "YXZ";
  craft.scale.setScalar(5.2);
  craft.add(drone.group);
  g.add(craft);

  // Camera beam while hovering over the site.
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const beamGeo = new THREE.ConeGeometry(0.8, 2.6, 24, 1, true);
  beamGeo.translate(0, -1.3, 0);
  const beam = part(g, beamGeo, beamMat);

  // Alert signal travelling from the node to the drone.
  const pulse = part(g, new THREE.IcosahedronGeometry(0.1, 1), glow(0x5ee0c8));

  const from = new THREE.Vector3();
  const to = new THREE.Vector3();
  let last = 0;
  const update = (t: number) => {
    const dt = Math.min(0.05, Math.max(0, t - last));
    last = t;
    const T = 14;
    const u = (t + 3) % T;
    // 0-2 alert, 2-4 takeoff, 4-6 fly, 6-9 hover, 9-11 return, 11-13 land, 13-14 idle
    const alert = u < 9 ? 1 : 0;
    rings.forEach((r, i) => {
      const k = (t * 0.6 + i / 3) % 1;
      r.scale.setScalar(0.3 + k * 1.4);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (alert ? 1 : 0.25);
    });
    beacon.scale.setScalar(alert ? 1 + Math.sin(t * 10) * 0.25 : 0.8);

    const up = smooth(2, 4, u) * (1 - smooth(11, 13, u));
    const out = smooth(4, 6, u) * (1 - smooth(9, 11, u));
    const moving = (u > 4 && u < 6) || (u > 9 && u < 11);
    craft.position.lerpVectors(home, site, out);
    craft.position.y = 0.42 + up * 2.2 + Math.sin(t * 2) * 0.06 * up;
    const heading = Math.atan2(site.x - home.x, site.z - home.z);
    // Face the camera-ish side while flying so the drone reads clearly.
    const turn = smooth(8.5, 9.5, u) * (1 - smooth(12, 13.5, u));
    craft.rotation.y = heading + turn * Math.PI * (heading > 0 ? -1 : 1) + Math.sin(t * 0.7) * 0.2;
    craft.rotation.x = moving ? 0.18 : 0;
    craft.rotation.z = Math.sin(t * 1.4) * 0.03 * up;
    drone.spin(dt, u > 1.5 && u < 13.3 ? 0.8 : 0);
    const hover = smooth(6, 6.5, u) * (1 - smooth(8.5, 9, u));
    drone.setRecording(hover > 0.5, t);
    beam.visible = hover > 0.01;
    beam.position.copy(craft.position);
    beamMat.opacity = 0.12 * hover;
    target.scale.setScalar(1 + Math.sin(t * 4) * 0.12 * alert);

    pulse.visible = u < 2.5;
    if (pulse.visible) {
      from.set(pole.position.x + 0.25, 4.3, pole.position.z);
      to.copy(craft.position);
      const k = (u * 1.2) % 1;
      pulse.position.lerpVectors(from, to, k);
      pulse.position.y += Math.sin(k * Math.PI) * 0.8;
    }
  };
  update(0);
  return { obj: g, update };
}
