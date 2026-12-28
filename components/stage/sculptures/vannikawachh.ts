import * as THREE from "three";
import { buildDroneModel } from "@/components/drone/drone-model";
import { sampleMission } from "@/lib/drone-mission";
import { glow, matte, part, type Sculpture } from "./kit";

/** A sensing pole raises an alert and the response drone flies the mission. */
export function vannikawachh(color: number): Sculpture & { drone: ReturnType<typeof buildDroneModel>; fly: (mission: number, dt: number, still: boolean) => void } {
  const g = new THREE.Group();
  const dark = matte(0x2a2d52);
  const main = matte(color, 0.45);
  const light = matte(0xfff4e6, 0.1);

  const pole = new THREE.Group();
  pole.position.set(-2.7, 0, -1.4);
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

  // Mission coordinates map onto the island: home on the right, the incident on the left.
  const toIsland = (x: number, z: number, out: THREE.Vector3) => out.set(0.3 - x * 2.4, 0, 0.4 + z * 2.2);
  const home = toIsland(-0.55, 0.25, new THREE.Vector3());
  const site = toIsland(0.55, -0.3, new THREE.Vector3());

  part(g, new THREE.CylinderGeometry(1.15, 1.2, 0.12, 24), dark, home.x, 0.06, home.z);
  part(g, new THREE.RingGeometry(0.85, 0.95, 32), glow(0x5ee0c8), home.x, 0.13, home.z).rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) part(g, new THREE.BoxGeometry(0.1, 0.02, 0.8), glow(0xfff4e6), home.x + s * 0.25, 0.13, home.z);
  part(g, new THREE.BoxGeometry(0.5, 0.02, 0.1), glow(0xfff4e6), home.x, 0.13, home.z);

  const target = part(g, new THREE.RingGeometry(0.45, 0.6, 32), glow(color, 0.9), site.x, 0.04, site.z);
  target.rotation.x = -Math.PI / 2;
  part(g, new THREE.CylinderGeometry(0.12, 0.2, 0.5, 8), main, site.x, 0.25, site.z);

  const drone = buildDroneModel();
  const craft = new THREE.Group();
  craft.rotation.order = "YXZ";
  craft.scale.setScalar(5.6);
  craft.add(drone.group);
  g.add(craft);

  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const beamGeo = new THREE.ConeGeometry(0.8, 2.4, 24, 1, true);
  beamGeo.translate(0, -1.2, 0);
  const beam = part(g, beamGeo, beamMat);
  const pulse = part(g, new THREE.IcosahedronGeometry(0.1, 1), glow(0x5ee0c8));
  const from = new THREE.Vector3(pole.position.x + 0.25, 4.3, pole.position.z);

  let stage = "";
  const fly = (t: number, dt: number, still: boolean) => {
    const s = sampleMission(t);
    stage = s.stage.id;
    const air = still ? 0 : Math.min(1, s.y * 3);
    toIsland(s.x, s.z, craft.position);
    craft.position.y = 0.45 + s.y * 2.1 + Math.sin(t * 2.1) * 0.05 * air;
    const sway = Math.sin(t * 1.3) * 0.025 * air;
    // The island mapping mirrors x, so mirror the heading too.
    craft.rotation.set(s.pitch + sway, -s.yaw, -s.roll + sway * 0.6);
    drone.spin(dt, s.throttle);
    const hover = stage === "HOVERING";
    drone.setRecording(hover, still ? 0.2 : t);
    beam.visible = hover;
    beam.position.copy(craft.position);
    beamMat.opacity = hover ? 0.12 : 0;
    pulse.visible = stage === "ARMING";
    if (pulse.visible) {
      const k = (s.progress * 3) % 1;
      pulse.position.lerpVectors(from, craft.position, k);
      pulse.position.y += Math.sin(k * Math.PI) * 0.8;
    }
  };

  const update = (t: number) => {
    const alert = stage === "ARMING" || stage === "TAKEOFF" || stage === "ENROUTE" || stage === "HOVERING" ? 1 : 0.25;
    rings.forEach((r, i) => {
      const k = (t * 0.6 + i / 3) % 1;
      r.scale.setScalar(0.3 + k * 1.4);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * alert;
    });
    beacon.scale.setScalar(alert === 1 ? 1 + Math.sin(t * 10) * 0.25 : 0.8);
    target.scale.setScalar(1 + Math.sin(t * 4) * 0.12 * alert);
  };
  fly(0, 0, true);
  update(0);
  return { obj: g, update, drone, fly };
}
