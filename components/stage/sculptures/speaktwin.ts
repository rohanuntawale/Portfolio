import * as THREE from "three";
import { glow, matte, panel, part, smooth, type Sculpture } from "./kit";

type J = "head" | "neck" | "lSh" | "rSh" | "lEl" | "rEl" | "lWr" | "rWr" | "hip" | "lHip" | "rHip" | "lKn" | "rKn" | "lAn" | "rAn";

const BASE: Record<J, [number, number, number]> = {
  head: [0, 3.05, 0],
  neck: [0, 2.62, 0],
  lSh: [-0.48, 2.45, 0],
  rSh: [0.48, 2.45, 0],
  lEl: [-0.62, 1.9, 0.05],
  rEl: [0.62, 1.9, 0.05],
  lWr: [-0.66, 1.38, 0.15],
  rWr: [0.66, 1.38, 0.15],
  hip: [0, 1.45, 0],
  lHip: [-0.24, 1.42, 0],
  rHip: [0.24, 1.42, 0],
  lKn: [-0.27, 0.78, 0.03],
  rKn: [0.27, 0.78, 0.03],
  lAn: [-0.3, 0.12, 0],
  rAn: [0.3, 0.12, 0],
};
const JOINTS = Object.keys(BASE) as J[];
const BONES: [J, J, number][] = [
  ["neck", "hip", 0.24],
  ["lSh", "rSh", 0.13],
  ["lHip", "rHip", 0.15],
  ["lSh", "lEl", 0.1],
  ["lEl", "lWr", 0.085],
  ["rSh", "rEl", 0.1],
  ["rEl", "rWr", 0.085],
  ["lHip", "lKn", 0.13],
  ["lKn", "lAn", 0.11],
  ["rHip", "rKn", 0.13],
  ["rKn", "rAn", 0.11],
  ["head", "neck", 0.08],
];

const FAULTS = [
  { label: "Slouching", fix: "Stand tall" },
  { label: "Shoulder tilt", fix: "Level shoulders" },
  { label: "Head tilt", fix: "Centre your head" },
  { label: "Leaning", fix: "Straighten torso" },
];

const UP = new THREE.Vector3(0, 1, 0);

function limb(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number, d: THREE.Vector3) {
  d.subVectors(b, a);
  const len = d.length();
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  mesh.scale.set(r, len, r);
}

/** A speaker whose posture drifts and is corrected live, with a coaching readout. */
export function speaktwin(color: number): Sculpture {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x3f6fb0, roughness: 0.6, emissive: 0x0c1830 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xe8b48a, roughness: 0.6, emissive: 0x2a1a10 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x2c3158, roughness: 0.6, emissive: 0x0c0e20 });
  const figure = new THREE.Group();
  figure.position.set(-0.7, 0.15, 0);
  g.add(figure);
  part(g, new THREE.CylinderGeometry(1.2, 1.3, 0.15, 32), matte(0x23264a), -0.7, 0.07);
  part(g, new THREE.RingGeometry(1.05, 1.12, 40), glow(color), -0.7, 0.16).rotation.x = -Math.PI / 2;

  const pose = Object.fromEntries(JOINTS.map((j) => [j, new THREE.Vector3(...BASE[j])])) as Record<J, THREE.Vector3>;
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const limbs = BONES.map(([a, b]) => part(figure, cyl, b === "neck" ? skin : /Hip|Kn|An/.test(b) && a !== "neck" ? pants : body));
  const head = new THREE.Group();
  figure.add(head);
  part(head, new THREE.SphereGeometry(0.28, 18, 14), skin).scale.set(0.88, 1.08, 0.95);
  part(head, new THREE.SphereGeometry(0.29, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), pants, 0, 0.04, -0.02).scale.set(0.9, 1.05, 1);
  for (const s of [-1, 1]) part(head, new THREE.SphereGeometry(0.03, 8, 6), pants, s * 0.09, 0.02, 0.25);
  const mouth = part(head, new THREE.BoxGeometry(0.1, 0.03, 0.02), pants, 0, -0.12, 0.25);
  const chest = part(figure, new THREE.SphereGeometry(1, 16, 12), body);
  const joints = JOINTS.filter((j) => j !== "head").map((j) => ({ j, m: part(figure, new THREE.SphereGeometry(1, 10, 8), /Wr/.test(j) ? skin : /Kn|An|Hip|hip/.test(j) ? pants : body) }));

  // Pose landmarks, like the points a pose detector returns.
  const dotMat = glow(0x8fd694);
  const dots = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 1), dotMat, JOINTS.length);
  dots.frustumCulled = false;
  figure.add(dots);
  const lineGeo = new THREE.BufferGeometry();
  const linePos = new THREE.BufferAttribute(new Float32Array(BONES.length * 6), 3);
  lineGeo.setAttribute("position", linePos);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x8fd694, depthTest: false, transparent: true });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  lines.renderOrder = 5;
  figure.add(lines);

  // Target posture shown as a faint outline.
  const ghostPts = BONES.flatMap(([a, b]) => [...BASE[a], ...BASE[b]]);
  const ghostGeo = new THREE.BufferGeometry();
  ghostGeo.setAttribute("position", new THREE.Float32BufferAttribute(ghostPts, 3));
  const ghostMat = new THREE.LineBasicMaterial({ color: 0x5ee0c8, transparent: true, opacity: 0.5, depthTest: false });
  const ghost = new THREE.LineSegments(ghostGeo, ghostMat);
  ghost.renderOrder = 4;
  figure.add(ghost);

  // Correction arrow above the head.
  const arrow = part(figure, new THREE.ConeGeometry(0.1, 0.22, 4), glow(0x5ee0c8));

  // Coaching readout.
  const hud = panel(2.3, 2.7, 320);
  hud.mesh.position.set(1.75, 2.0, 0.2);
  hud.mesh.rotation.y = -0.25;
  g.add(hud.mesh);
  part(g, new THREE.CylinderGeometry(0.04, 0.06, 0.7, 6), matte(0x23264a), 1.75, 0.35, 0.2);

  // Voice waveform in front of the speaker.
  const W = 18;
  const wave = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1, 0.06), glow(color), W);
  wave.frustumCulled = false;
  g.add(wave);

  const m = new THREE.Matrix4();
  const d = new THREE.Vector3();
  const bad = new THREE.Color(0xff7a59);
  const good = new THREE.Color(0x8fd694);
  const c = new THREE.Color();
  let lastDraw = -1;
  const PHASE = 5;

  const draw = (t: number, fault: number, err: number) => {
    const { ctx, canvas } = hud;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(14,16,36,0.88)";
    ctx.beginPath();
    ctx.roundRect(2, 2, w - 4, h - 4, 22);
    ctx.fill();
    ctx.strokeStyle = "#ffc857";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffc857";
    ctx.font = "bold 20px monospace";
    ctx.fillText("● LIVE COACH", 22, 40);
    const fixing = err > 0.25;
    ctx.fillStyle = fixing ? "#ff7a59" : "#8fd694";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText(fixing ? FAULTS[fault].label : "Good posture", 22, 86);
    ctx.fillStyle = "#fff4e6";
    ctx.font = "22px sans-serif";
    ctx.fillText(fixing ? `→ ${FAULTS[fault].fix}` : "Keep it up", 22, 120);
    const rows: [string, number, string][] = [
      ["Posture", 1 - err * 0.6, `${Math.round(98 - err * 55)}`],
      ["Pace", 0.7 + Math.sin(t * 0.7) * 0.1, `${Math.round(138 + Math.sin(t * 0.7) * 12)} wpm`],
      ["Pitch", 0.55 + Math.sin(t * 1.1) * 0.12, `${Math.round(126 + Math.sin(t * 1.1) * 10)} Hz`],
      ["Fillers", 0.15 + (Math.floor(t / 4) % 3) * 0.12, `${Math.floor(t / 4) % 3}`],
    ];
    rows.forEach(([k, v, s], i) => {
      const y = 168 + i * 50;
      ctx.fillStyle = "#b4b6d0";
      ctx.font = "19px monospace";
      ctx.textAlign = "left";
      ctx.fillText(k, 22, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#fff4e6";
      ctx.fillText(s, w - 22, y);
      ctx.textAlign = "left";
      ctx.fillStyle = "#2e3358";
      ctx.fillRect(22, y + 10, w - 44, 10);
      ctx.fillStyle = i === 0 ? (fixing ? "#ff7a59" : "#8fd694") : "#ffc857";
      ctx.fillRect(22, y + 10, (w - 44) * v, 10);
    });
    hud.tex.needsUpdate = true;
  };

  const update = (time: number) => {
    const t = time + 1.5;
    const fault = Math.floor(t / PHASE) % FAULTS.length;
    const u = t % PHASE;
    // Drift into the fault, hold, then get corrected.
    const err = smooth(0.2, 1.2, u) * (1 - smooth(2.6, 3.8, u));
    for (const j of JOINTS) pose[j].set(...BASE[j]);
    const upper: J[] = ["head", "neck", "lSh", "rSh", "lEl", "rEl", "lWr", "rWr"];
    if (fault === 0) {
      for (const j of upper) {
        const k = (pose[j].y - 1.4) / 1.6;
        pose[j].z += err * 0.45 * k;
        pose[j].y -= err * 0.22 * k;
      }
      pose.lSh.z += err * 0.15;
      pose.rSh.z += err * 0.15;
      pose.lSh.x += err * 0.08;
      pose.rSh.x -= err * 0.08;
    } else if (fault === 1) {
      pose.lSh.y += err * 0.2;
      pose.rSh.y -= err * 0.2;
      pose.lEl.y += err * 0.18;
      pose.rEl.y -= err * 0.18;
      pose.lWr.y += err * 0.16;
      pose.rWr.y -= err * 0.16;
      pose.head.x += err * 0.1;
    } else if (fault === 2) {
      pose.head.x -= err * 0.32;
      pose.head.y -= err * 0.08;
    } else {
      for (const j of upper) pose[j].x += err * 0.35 * ((pose[j].y - 1.3) / 1.7);
    }
    // Speaking gestures.
    const gest = Math.sin(t * 2.2);
    pose.rWr.y += 0.35 + gest * 0.12;
    pose.rWr.z += 0.3;
    pose.rWr.x += 0.15;
    pose.rEl.z += 0.12;
    pose.lWr.y += 0.2 - gest * 0.08;
    pose.lWr.z += 0.22;
    pose.head.y += Math.sin(t * 3) * 0.015;

    BONES.forEach(([a, b, r], i) => {
      limb(limbs[i], pose[a], pose[b], r, d);
      linePos.setXYZ(i * 2, pose[a].x, pose[a].y, pose[a].z);
      linePos.setXYZ(i * 2 + 1, pose[b].x, pose[b].y, pose[b].z);
    });
    linePos.needsUpdate = true;
    for (const { j, m: jm } of joints) {
      jm.position.copy(pose[j]);
      jm.scale.setScalar(/Sh/.test(j) ? 0.14 : /Wr/.test(j) ? 0.09 : /Kn|An/.test(j) ? 0.12 : /El/.test(j) ? 0.1 : 0.16);
    }
    mouth.scale.y = 0.6 + Math.abs(Math.sin(t * 12)) * 1.6;
    head.position.copy(pose.head);
    d.subVectors(pose.head, pose.neck).normalize();
    head.quaternion.setFromUnitVectors(UP, d);
    chest.position.lerpVectors(pose.lSh, pose.rSh, 0.5).lerp(pose.hip, 0.35);
    d.subVectors(pose.neck, pose.hip).normalize();
    chest.quaternion.setFromUnitVectors(UP, d);
    chest.scale.set(0.4, 0.52, 0.22);
    JOINTS.forEach((j, i) => dots.setMatrixAt(i, m.makeTranslation(pose[j].x, pose[j].y, pose[j].z + 0.3)));
    dots.instanceMatrix.needsUpdate = true;
    c.copy(good).lerp(bad, smooth(0.1, 0.5, err));
    dotMat.color.copy(c);
    lineMat.color.copy(c);
    ghostMat.opacity = 0.15 + err * 0.6;
    arrow.visible = err > 0.2;
    arrow.position.set(pose.head.x, pose.head.y + 0.75 + Math.sin(t * 6) * 0.06, pose.head.z);
    figure.rotation.y = 0.25 + Math.sin(t * 0.5) * 0.25;

    for (let i = 0; i < W; i++) {
      const a = (i / (W - 1) - 0.5) * 1.8;
      const hgt = 0.05 + Math.abs(Math.sin(t * 7 + i * 0.8) * Math.sin(t * 2.3 + i * 0.3)) * 0.45;
      m.makeScale(1, hgt, 1).setPosition(-0.7 + Math.sin(a) * 1.45, 0.1 + hgt / 2, Math.cos(a) * 1.45);
      wave.setMatrixAt(i, m);
    }
    wave.instanceMatrix.needsUpdate = true;

    if (Math.abs(t - lastDraw) > 0.12) {
      lastDraw = t;
      draw(t, fault, err);
    }
  };
  update(0);
  return { obj: g, update };
}
