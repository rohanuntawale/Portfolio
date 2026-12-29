import * as THREE from "three";
import { part } from "./sculptures/kit";

const SKIN = 0xc98a5e;
const HAIR = 0x1c1412;
const BLAZER = 0x4f6f9c;
const SHIRT = 0xf3ead8;
const PANTS = 0x2a3350;

function soft(color: number, rough = 0.7) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  m.userData.env = 0.25;
  return m;
}

function ball(parent: THREE.Object3D, r: number, mat: THREE.Material, x: number, y: number, z: number, s: [number, number, number] = [1, 1, 1], seg = 20) {
  const m = part(parent, new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, x, y, z);
  m.scale.set(...s);
  return m;
}

function limb(parent: THREE.Object3D, r: number, len: number, mat: THREE.Material) {
  const g = new THREE.CapsuleGeometry(r, len, 6, 14);
  g.translate(0, -len / 2 - r * 0.4, 0);
  return part(parent, g, mat);
}

function joint(parent: THREE.Object3D, x: number, y: number, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

/** Paints the face onto the head's sphere texture. The front of the head is at u = 0.25. */
function faceTexture(low: boolean) {
  const W = low ? 512 : 1024;
  const H = W / 2;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.scale(W / 1024, W / 1024);
  g.fillStyle = "#c98a5e";
  g.fillRect(0, 0, 1024, 512);
  const cx = 256;

  // Soft jaw shadow so the 3D beard sits on the face.
  g.fillStyle = "rgba(70,42,30,0.28)";
  g.beginPath();
  g.ellipse(cx, 360, 120, 70, 0, 0, Math.PI * 2);
  g.fill();

  // Moustache.
  g.fillStyle = "#2a1c16";
  g.beginPath();
  g.ellipse(cx - 18, 322, 24, 8, -0.12, 0, Math.PI * 2);
  g.ellipse(cx + 18, 322, 24, 8, 0.12, 0, Math.PI * 2);
  g.fill();

  // Smile.
  g.fillStyle = "#5a2420";
  g.beginPath();
  g.moveTo(cx - 34, 338);
  g.quadraticCurveTo(cx, 380, cx + 34, 338);
  g.quadraticCurveTo(cx, 346, cx - 34, 338);
  g.fill();
  g.fillStyle = "#fff8ee";
  g.beginPath();
  g.moveTo(cx - 27, 341);
  g.quadraticCurveTo(cx, 347, cx + 27, 341);
  g.quadraticCurveTo(cx, 356, cx - 27, 341);
  g.fill();

  // Brows.
  g.strokeStyle = "#1e1512";
  g.lineCap = "round";
  g.lineWidth = 9;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + s * 26, 196);
    g.quadraticCurveTo(cx + s * 52, 184, cx + s * 80, 198);
    g.stroke();
  }

  // Cheeks.
  for (const s of [-1, 1]) {
    const r = g.createRadialGradient(cx + s * 78, 300, 0, cx + s * 78, 300, 26);
    r.addColorStop(0, "rgba(220,100,80,0.35)");
    r.addColorStop(1, "rgba(220,100,80,0)");
    g.fillStyle = r;
    g.fillRect(cx + s * 78 - 30, 270, 60, 60);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A stylized full-body avatar that waves and follows the cursor. Stands on y = 0, facing +z. */
export function buildAvatar(height: number, low: boolean) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const seg = low ? 12 : 22;

  const skin = soft(SKIN, 0.6);
  const hair = soft(HAIR, 0.55);
  const blazer = soft(BLAZER, 0.75);
  const blazerDark = soft(0x3e5a84, 0.75);
  const shirt = soft(SHIRT, 0.8);
  const pants = soft(PANTS, 0.8);
  const shoe = soft(0x1a1a24, 0.4);
  const frame = new THREE.MeshBasicMaterial({ color: 0x1a1a22 });
  const white = soft(0xffffff, 0.3);
  const pupil = soft(0x1a100c, 0.2);

  // Legs.
  for (const s of [-1, 1]) {
    const leg = joint(body, s * 0.2, 1.35);
    limb(leg, 0.15, 0.95, pants);
    ball(body, 0.16, shoe, s * 0.21, 0.1, 0.08, [1, 0.65, 1.5], seg);
  }
  ball(body, 0.36, pants, 0, 1.35, 0, [1.05, 0.6, 0.75], seg);

  // Torso.
  const torso = joint(body, 0, 1.35);
  const chest = part(torso, new THREE.CylinderGeometry(0.46, 0.4, 1.05, seg), blazer, 0, 0.55, 0);
  chest.scale.z = 0.68;
  ball(torso, 0.46, blazer, 0, 1.05, 0, [1.12, 0.42, 0.68], seg);
  const shirtFront = part(torso, new THREE.CylinderGeometry(0.47, 0.41, 1.0, seg, 1, true, -0.42, 0.84), shirt, 0, 0.56, 0);
  shirtFront.scale.z = 0.7;
  for (const s of [-1, 1]) {
    const lapel = part(torso, new THREE.BoxGeometry(0.16, 0.62, 0.04), blazerDark, s * 0.17, 0.78, 0.31);
    lapel.rotation.set(-0.08, s * 0.35, s * 0.28);
    const collar = part(torso, new THREE.BoxGeometry(0.18, 0.12, 0.05), shirt, s * 0.11, 1.17, 0.22);
    collar.rotation.set(-0.4, s * 0.4, s * 0.5);
  }
  for (let i = 0; i < 3; i++) ball(torso, 0.018, white, 0, 0.85 - i * 0.22, 0.32 - i * 0.01, [1, 1, 1], 8);
  part(torso, new THREE.BoxGeometry(0.14, 0.03, 0.03), blazerDark, 0.3, 0.82, 0.25).rotation.y = 0.6;

  // Arms.
  const arms = [-1, 1].map((s) => {
    const shoulder = joint(torso, s * 0.55, 1.02);
    ball(shoulder, 0.16, blazer, 0, 0, 0, [1, 1, 1], seg);
    limb(shoulder, 0.13, 0.36, blazer);
    const elbow = joint(shoulder, 0, -0.5);
    limb(elbow, 0.115, 0.32, blazer);
    const hand = joint(elbow, 0, -0.52);
    ball(hand, 0.11, skin, 0, -0.04, 0, [0.9, 1.1, 0.75], seg);
    ball(hand, 0.045, skin, -s * 0.09, 0, 0.03, [1, 1.3, 1], 8);
    shoulder.rotation.z = s * 0.12;
    return { shoulder, elbow, hand, s };
  });

  // Neck and head.
  part(torso, new THREE.CylinderGeometry(0.14, 0.16, 0.3, seg), skin, 0, 1.25, 0);
  const head = joint(torso, 0, 1.35);
  const R = 0.56;
  const faceMat = soft(0xffffff, 0.6);
  faceMat.map = faceTexture(low);
  const skull = new THREE.Group();
  skull.position.y = R * 0.95;
  head.add(skull);
  const face = part(skull, new THREE.SphereGeometry(R, low ? 24 : 40, low ? 18 : 30), faceMat);
  face.scale.set(0.95, 1.08, 0.95);

  const onFace = (x: number, y: number, out = 0) => {
    const z = Math.sqrt(Math.max(0, R * R - x * x - y * y)) * 0.95 + out;
    return [x * 0.95, y * 1.08, z] as const;
  };

  // Eyes.
  const eyes = [-1, 1].map((s) => {
    const e = joint(skull, ...onFace(s * 0.2, 0.06, -0.03));
    ball(e, 0.075, white, 0, 0, 0, [1, 1.05, 0.6], seg);
    const p = ball(e, 0.045, pupil, 0, 0, 0.035, [1, 1.1, 0.5], seg);
    ball(p, 0.014, white, 0.015, 0.018, 0.04, [1, 1, 1], 6);
    return { e, p };
  });
  ball(skull, 0.07, skin, ...onFace(0, -0.07, 0.0), [1, 0.9, 0.9], seg);

  // Glasses: thin dark rims, close to the face.
  const glasses = joint(skull, 0, 0.05, R * 0.92);
  for (const s of [-1, 1]) {
    const rim = part(glasses, new THREE.TorusGeometry(0.125, 0.012, 8, 28), frame, s * 0.175, 0, 0.02);
    rim.scale.set(1.05, 0.82, 1);
    rim.rotation.y = s * 0.12;
    part(glasses, new THREE.BoxGeometry(0.018, 0.018, 0.42), frame, s * 0.4, 0.015, -0.22).rotation.y = -s * 0.22;
  }
  part(glasses, new THREE.BoxGeometry(0.08, 0.016, 0.016), frame, 0, 0.01, 0.03);

  // Short beard along the jaw, kept in front of the neck.
  const beard = soft(0x2a1c16, 0.7);
  ball(skull, 0.2, beard, 0, -0.34, 0.28, [1.35, 0.7, 0.7], seg);
  for (const s of [-1, 1]) ball(skull, 0.12, beard, s * 0.28, -0.22, 0.28, [0.8, 1.1, 0.55], seg);

  // Ears.
  for (const s of [-1, 1]) ball(skull, 0.11, skin, s * 0.53, -0.02, 0, [0.5, 1, 0.8], seg);

  // Hair.
  const cap = part(skull, new THREE.SphereGeometry(R * 1.05, seg + 8, seg, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, 0.04, -0.02);
  cap.scale.set(0.98, 1.1, 1);
  cap.rotation.x = -0.32;
  const back = part(skull, new THREE.SphereGeometry(R * 1.04, seg + 8, seg, Math.PI, Math.PI, 0, Math.PI * 0.62), hair, 0, 0.02, -0.01);
  back.scale.set(0.98, 1.1, 1);
  const tufts: [number, number, number, number, number][] = [
    [-0.28, 0.42, 0.3, 0.2, 0.4],
    [-0.08, 0.5, 0.36, 0.22, 0.2],
    [0.14, 0.5, 0.34, 0.22, -0.2],
    [0.32, 0.42, 0.26, 0.18, -0.5],
    [0, 0.6, 0.05, 0.3, 0],
    [-0.25, 0.55, 0.05, 0.24, 0.3],
    [0.25, 0.55, 0.05, 0.24, -0.3],
  ];
  for (const [x, y, z, r, rz] of tufts) {
    const t = ball(skull, r, hair, x, y, z, [1.2, 0.7, 1], seg);
    t.rotation.z = rz;
  }
  for (const s of [-1, 1]) ball(skull, 0.12, hair, s * 0.5, 0.18, 0.05, [0.4, 1.2, 0.8], seg);

  const shadow = part(group, new THREE.CircleGeometry(0.7, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }), 0, 0.01, 0);
  shadow.rotation.x = -Math.PI / 2;

  // Normalise to the requested height.
  const box = new THREE.Box3().setFromObject(body);
  body.scale.setScalar(height / box.max.y);
  shadow.scale.setScalar(height / box.max.y);

  const wave = arms[1];
  const rest = arms[0];
  let lookX = 0;
  let lookY = 0;
  let hop = 0;

  const react = () => {
    hop = 1;
  };

  const update = (t: number, dt: number, pointer: THREE.Vector2, still: boolean) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 5);
    lookX += (pointer.x - lookX) * k;
    lookY += (pointer.y - lookY) * k;
    if (hop > 0) hop = Math.max(0, hop - dt * 1.15);
    const bounce = hop > 0 ? Math.sin((1 - hop) * Math.PI) : 0;
    body.rotation.y = lookX * 0.35 + bounce * 0.18;
    body.position.y = bounce * 0.42;
    head.rotation.y = lookX * 0.45 + (still ? 0 : Math.sin(t * 0.7) * 0.06);
    head.rotation.x = lookY * 0.22 - bounce * 0.22;
    torso.position.y = 1.35 + (still ? 0 : Math.sin(t * 2) * 0.012) + bounce * 0.04;
    for (const { e, p } of eyes) {
      p.position.x = lookX * 0.02;
      p.position.y = -lookY * 0.015;
      const blink = still ? 1 : (t % 4) > 3.85 ? 0.1 : 1;
      e.scale.y = blink;
    }
    rest.shoulder.rotation.z = -0.18 - (still ? 0 : Math.sin(t * 2) * 0.02) - bounce * 1.7;
    rest.elbow.rotation.x = -0.25 + bounce * 0.2;

    // Wave on click, and every few seconds otherwise. At rest the arm stays down.
    const cycle = t % 7;
    const idle = still ? 0 : THREE.MathUtils.smoothstep(cycle, 0.2, 0.9) * (1 - THREE.MathUtils.smoothstep(cycle, 3.4, 4.1));
    const up = Math.max(idle, bounce);
    wave.shoulder.rotation.z = THREE.MathUtils.lerp(0.12, 2.45, up);
    wave.shoulder.rotation.x = THREE.MathUtils.lerp(0, -0.3, up);
    wave.elbow.rotation.x = THREE.MathUtils.lerp(-0.15, 0, up);
    wave.elbow.rotation.z = THREE.MathUtils.lerp(0, 0.85 + (still ? 0 : Math.sin(t * 9) * 0.4), up);
  };
  update(0, 0, new THREE.Vector2(), true);
  return { group, update, react };
}
