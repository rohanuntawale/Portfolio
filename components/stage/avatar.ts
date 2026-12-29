import * as THREE from "three";
import { part } from "./sculptures/kit";

const SKIN = 0xc6865a;
const HAIR = 0x16110f;
const SHIRT = 0x4d7eae;
const SHIRT_DARK = 0x3d6894;
const WHITE = 0xf4f1ea;

function soft(color: number, rough = 0.62) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
  m.userData.env = 0.28;
  return m;
}

function ball(parent: THREE.Object3D, r: number, mat: THREE.Material, x: number, y: number, z: number, s: [number, number, number] = [1, 1, 1], seg = 22) {
  const m = part(parent, new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat, x, y, z);
  m.scale.set(...s);
  return m;
}

function joint(parent: THREE.Object3D, x: number, y: number, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

/** Face paint for the front of the head. The front sits at u = 0.25. */
function faceTexture(low: boolean) {
  const W = low ? 512 : 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = W / 2;
  const g = c.getContext("2d")!;
  g.scale(W / 1024, W / 1024);
  g.fillStyle = "#c6865a";
  g.fillRect(0, 0, 1024, 512);
  const cx = 256;

  const jaw = g.createRadialGradient(cx, 340, 20, cx, 360, 150);
  jaw.addColorStop(0, "rgba(90,52,36,0.08)");
  jaw.addColorStop(1, "rgba(70,40,28,0.22)");
  g.fillStyle = jaw;
  g.fillRect(cx - 170, 250, 340, 220);

  g.fillStyle = "rgba(42,28,22,0.55)";
  g.beginPath();
  g.ellipse(cx, 392, 70, 28, 0, 0, Math.PI);
  g.fill();
  g.fillStyle = "#2a1c16";
  g.beginPath();
  g.ellipse(cx - 16, 318, 22, 7, -0.15, 0, Math.PI * 2);
  g.ellipse(cx + 16, 318, 22, 7, 0.15, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#6a2e2a";
  g.beginPath();
  g.moveTo(cx - 36, 338);
  g.quadraticCurveTo(cx, 372, cx + 36, 338);
  g.quadraticCurveTo(cx, 348, cx - 36, 338);
  g.fill();
  g.fillStyle = "#fff8f0";
  g.beginPath();
  g.moveTo(cx - 28, 341);
  g.quadraticCurveTo(cx, 348, cx + 28, 341);
  g.quadraticCurveTo(cx, 356, cx - 28, 341);
  g.fill();

  g.strokeStyle = "#1a1210";
  g.lineCap = "round";
  g.lineWidth = 8;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + s * 24, 198);
    g.quadraticCurveTo(cx + s * 50, 186, cx + s * 78, 200);
    g.stroke();
  }

  for (const s of [-1, 1]) {
    const cheek = g.createRadialGradient(cx + s * 74, 292, 0, cx + s * 74, 292, 28);
    cheek.addColorStop(0, "rgba(196,96,78,0.28)");
    cheek.addColorStop(1, "rgba(196,96,78,0)");
    g.fillStyle = cheek;
    g.fillRect(cx + s * 74 - 30, 262, 60, 60);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function sleeve(parent: THREE.Object3D, mat: THREE.Material, side: number) {
  const arm = joint(parent, side * 0.62, 1.18, 0.02);
  const upper = part(arm, new THREE.CylinderGeometry(0.2, 0.17, 0.42, 16), mat, 0, -0.16, 0);
  upper.rotation.z = side * 0.18;
  const cuff = part(arm, new THREE.CylinderGeometry(0.175, 0.17, 0.06, 16), soft(SHIRT_DARK, 0.7), 0, -0.38, 0);
  cuff.rotation.z = side * 0.18;
  return arm;
}

/** A waist-up bust that follows the cursor. Stands on y = 0, facing +z. */
export function buildAvatar(height: number, low: boolean) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const seg = low ? 14 : 24;

  const skin = soft(SKIN, 0.55);
  const hair = soft(HAIR, 0.48);
  const shirt = soft(SHIRT, 0.72);
  const shirtDark = soft(SHIRT_DARK, 0.74);
  const white = soft(WHITE, 0.7);
  const frame = new THREE.MeshBasicMaterial({ color: 0x1c1a1c });
  const eyeWhite = soft(0xf7f4ef, 0.28);
  const pupil = soft(0x1a120e, 0.22);

  // Shirt torso, cut off at the waist like the reference bust.
  const torso = joint(body, 0, 0.15);
  const chest = part(torso, new THREE.CylinderGeometry(0.62, 0.7, 1.35, seg), shirt, 0, 0.72, 0);
  chest.scale.z = 0.62;
  ball(torso, 0.62, shirt, 0, 1.32, 0, [1.18, 0.38, 0.62], seg);
  const hem = part(torso, new THREE.SphereGeometry(0.7, seg, 12, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), shirt, 0, 0.08, 0);
  hem.scale.set(1, 0.42, 0.62);

  const placket = part(torso, new THREE.BoxGeometry(0.11, 1.22, 0.035), white, 0, 0.68, 0.41);
  placket.rotation.x = -0.04;
  for (const s of [-1, 1]) {
    const collar = part(torso, new THREE.BoxGeometry(0.26, 0.14, 0.04), white, s * 0.15, 1.4, 0.3);
    collar.rotation.set(-0.45, s * 0.25, s * 0.35);
  }
  ball(torso, 0.16, skin, 0, 1.42, 0.08, [1.15, 0.7, 0.8], seg);

  // Arms posed like the reference: one hand forward, the other relaxed.
  const right = sleeve(torso, shirt, -1);
  const rightFore = joint(right, -0.06, -0.42, 0.02);
  part(rightFore, new THREE.CapsuleGeometry(0.078, 0.46, 5, 12), skin, 0, -0.26, 0.04);
  const rightHand = joint(rightFore, 0.02, -0.56, 0.12);
  ball(rightHand, 0.11, skin, 0, 0, 0, [1.2, 0.5, 1.45], seg);
  for (let i = 0; i < 4; i++) ball(rightHand, 0.032, skin, -0.07 + i * 0.045, -0.01, 0.12, [0.75, 0.65, 1.7], 8);
  ball(rightHand, 0.03, skin, -0.1, 0.01, 0.02, [1.3, 0.7, 0.8], 8);
  right.rotation.set(-0.7, 0.2, -0.55);
  rightFore.rotation.set(-1.05, 0.25, 0.2);

  const left = sleeve(torso, shirt, 1);
  const leftFore = joint(left, 0.05, -0.42, 0);
  part(leftFore, new THREE.CapsuleGeometry(0.074, 0.5, 5, 12), skin, 0, -0.28, 0);
  ball(leftFore, 0.085, skin, 0.01, -0.58, 0.02, [0.9, 1.2, 0.7], seg);
  left.rotation.set(0.12, -0.08, 0.28);
  leftFore.rotation.x = 0.18;

  // Neck and head.
  part(torso, new THREE.CylinderGeometry(0.15, 0.17, 0.28, seg), skin, 0, 1.52, 0);
  const head = joint(torso, 0, 1.62);
  const R = 0.5;
  const faceMat = soft(0xffffff, 0.55);
  faceMat.map = faceTexture(low);
  const skull = new THREE.Group();
  skull.position.y = R * 0.92;
  head.add(skull);
  const face = part(skull, new THREE.SphereGeometry(R, low ? 28 : 42, low ? 20 : 32), faceMat);
  face.scale.set(0.92, 1.08, 0.94);

  const onFace = (x: number, y: number, out = 0) => {
    const z = Math.sqrt(Math.max(0, R * R - x * x - y * y)) * 0.94 + out;
    return [x * 0.92, y * 1.08, z] as const;
  };

  const eyes = [-1, 1].map((s) => {
    const e = joint(skull, ...onFace(s * 0.17, 0.05, -0.02));
    ball(e, 0.062, eyeWhite, 0, 0, 0, [1.05, 1, 0.55], seg);
    const p = ball(e, 0.034, pupil, 0, 0, 0.028, [1, 1.05, 0.5], seg);
    ball(p, 0.011, eyeWhite, 0.012, 0.012, 0.02, [1, 1, 1], 6);
    return { e, p };
  });
  ball(skull, 0.055, skin, ...onFace(0, -0.06, 0.01), [0.9, 1.05, 1.15], seg);

  const glasses = joint(skull, 0, 0.045, R * 0.9);
  for (const s of [-1, 1]) {
    const rim = part(glasses, new THREE.TorusGeometry(0.112, 0.009, 8, 28), frame, s * 0.155, 0, 0.02);
    rim.scale.set(1.08, 0.86, 1);
    rim.rotation.y = s * 0.1;
    part(glasses, new THREE.BoxGeometry(0.012, 0.012, 0.36), frame, s * 0.34, 0.012, -0.18).rotation.y = -s * 0.28;
  }
  part(glasses, new THREE.BoxGeometry(0.07, 0.012, 0.012), frame, 0, 0.008, 0.028);

  for (const s of [-1, 1]) ball(skull, 0.09, skin, s * 0.46, -0.02, 0, [0.45, 1, 0.75], seg);

  const cap = part(skull, new THREE.SphereGeometry(R * 1.05, seg + 6, seg, 0, Math.PI * 2, 0, Math.PI * 0.4), hair, 0, 0.06, -0.03);
  cap.scale.set(0.96, 1.04, 1);
  cap.rotation.x = -0.42;
  const back = part(skull, new THREE.SphereGeometry(R * 1.03, seg + 6, seg, Math.PI, Math.PI, 0, Math.PI * 0.58), hair, 0, 0.02, -0.02);
  back.scale.set(0.96, 1.06, 1);
  const tufts: [number, number, number, number][] = [
    [-0.22, 0.4, 0.22, 0.16],
    [-0.06, 0.46, 0.26, 0.17],
    [0.12, 0.46, 0.24, 0.16],
    [0.26, 0.38, 0.18, 0.14],
    [0, 0.52, 0.04, 0.2],
    [-0.2, 0.48, 0.02, 0.16],
    [0.2, 0.48, 0.02, 0.16],
    [-0.32, 0.28, 0.12, 0.12],
    [0.32, 0.28, 0.12, 0.12],
  ];
  for (const [x, y, z, r] of tufts) ball(skull, r, hair, x, y, z, [1.15, 0.72, 1], seg);
  for (const s of [-1, 1]) ball(skull, 0.1, hair, s * 0.42, 0.16, 0.02, [0.38, 1.15, 0.75], seg);

  const shadow = part(group, new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), 0, 0.01, 0);
  shadow.rotation.x = -Math.PI / 2;

  const box = new THREE.Box3().setFromObject(body);
  const scale = height / (box.max.y - box.min.y);
  body.scale.setScalar(scale);
  body.position.y = -box.min.y * scale;
  shadow.scale.setScalar(scale);

  let lookX = 0;
  let lookY = 0;
  const update = (t: number, dt: number, pointer: THREE.Vector2, still: boolean) => {
    const k = still ? 1 : 1 - Math.exp(-dt * 5);
    lookX += (pointer.x - lookX) * k;
    lookY += (pointer.y - lookY) * k;
    body.rotation.y = lookX * 0.28;
    head.rotation.y = lookX * 0.4 + (still ? 0 : Math.sin(t * 0.7) * 0.04);
    head.rotation.x = lookY * 0.18;
    torso.position.y = 0.15 + (still ? 0 : Math.sin(t * 1.6) * 0.01);
    rightHand.rotation.z = still ? 0 : Math.sin(t * 1.4) * 0.06;
    for (const { e, p } of eyes) {
      p.position.x = lookX * 0.016;
      p.position.y = -lookY * 0.012;
      e.scale.y = still ? 1 : (t % 4.2) > 4.02 ? 0.12 : 1;
    }
  };
  update(0, 0, new THREE.Vector2(), true);
  return { group, update };
}
