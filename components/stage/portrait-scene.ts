import * as THREE from "three";
import { disposeScene, type Stage } from "./stage";
import { C, fontFamily, seeded } from "./palette";

const CW = 3;
const CH = 3.9;

function cardTexture(low: boolean) {
  const scale = low ? 160 : 260;
  const c = document.createElement("canvas");
  c.width = CW * scale;
  c.height = CH * scale;
  const g = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  g.fillStyle = "#172134";
  g.fillRect(0, 0, W, H);

  // Faint star-chart grid behind the shoulders.
  const cx = W / 2;
  const cy = H * 0.62;
  g.strokeStyle = "rgba(236,230,214,0.13)";
  g.lineWidth = Math.max(1, scale / 180);
  for (let r = W * 0.14; r < W * 0.9; r += W * 0.12) {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * W * 0.14, cy + Math.sin(a) * W * 0.14);
    g.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * W);
    g.stroke();
  }
  const rand = seeded(7);
  g.fillStyle = "rgba(236,230,214,0.5)";
  for (let i = 0; i < 70; i++) {
    const s = (0.6 + Math.pow(rand(), 3) * 2.2) * (scale / 200);
    g.beginPath();
    g.arc(rand() * W, rand() * H, s, 0, Math.PI * 2);
    g.fill();
  }

  const display = fontFamily("--font-barlow-condensed", "sans-serif");
  const mono = fontFamily("--font-jetbrains", "monospace");
  g.fillStyle = "#d93a2b";
  g.fillRect(0, 0, W * 0.028, H);
  g.fillStyle = "#ece6d6";
  g.font = `italic 700 ${H * 0.17}px ${display}`;
  g.textBaseline = "top";
  g.fillText("44", W * 0.08, H * 0.04);
  g.fillStyle = "#a3abba";
  g.font = `600 ${H * 0.026}px ${mono}`;
  g.textAlign = "right";
  g.fillText("DRIVER ENTRY", W * 0.94, H * 0.06);
  g.fillText("21.15°N 79.09°E", W * 0.94, H * 0.1);

  g.strokeStyle = "rgba(236,230,214,0.35)";
  g.lineWidth = Math.max(1, scale / 130);
  g.strokeRect(W * 0.05, H * 0.025, W * 0.92, H * 0.95);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = low ? 1 : 4;
  return tex;
}

export interface PortraitScene {
  tilt: (x: number, y: number) => void;
  dispose: () => void;
}

export function createPortraitScene(
  stage: Stage,
  el: HTMLElement,
  src: string,
  onReady: () => void,
  onLayout: (box: { left: number; width: number; bottom: number }) => void,
): PortraitScene {
  const low = stage.quality === "low";
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const card = new THREE.Group();
  scene.add(card);

  const side = new THREE.MeshLambertMaterial({ color: C.hairline, toneMapped: false });
  const face = new THREE.MeshBasicMaterial({ map: cardTexture(low), toneMapped: false });
  const back = new THREE.MeshLambertMaterial({ color: C.ink, toneMapped: false });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, 0.08), [side, side, side, side, face, back]);
  card.add(slab);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x223, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-2, 3, 4);
  scene.add(key);

  let disposed = false;
  const loader = new THREE.TextureLoader();
  loader.load(src, (tex) => {
    if (disposed) {
      tex.dispose();
      return;
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = low ? 1 : 4;
    const img = tex.image as HTMLImageElement;
    const ph = CH * 0.8;
    const pw = ph * (img.width / img.height);
    const portrait = new THREE.Mesh(
      new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }),
    );
    portrait.position.set(0.05, -CH / 2 + ph / 2 + 0.1, 0.22);
    card.add(portrait);
    onReady();
    stage.invalidate();
  });

  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;

  const remove = stage.add({
    el,
    scene,
    camera,
    resize: (w, h) => {
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const fitH = (CH * 1.06) / 2 / Math.tan(fov / 2);
      const fitW = (CW * 1.08) / 2 / (Math.tan(fov / 2) * camera.aspect);
      const dist = Math.max(fitH, fitW);
      // Sit the card at the bottom of its slot, close to the name.
      const spare = Math.max(0, dist * Math.tan(fov / 2) - (CH * 1.06) / 2);
      const spareX = Math.max(0, dist * Math.tan(fov / 2) * camera.aspect - (CW * 1.08) / 2);
      camera.position.set(spareX, spare, dist);
      camera.lookAt(spareX, spare, 0);
      const px = h / (2 * dist * Math.tan(fov / 2));
      onLayout({ left: w / 2 + (-CW / 2 - spareX) * px, width: CW * px, bottom: h / 2 - (CH / 2 + spare) * px });
    },
    update: (dt, t) => {
      if (dt === 0) {
        card.rotation.set(0, 0, 0);
        return;
      }
      const k = 1 - Math.exp(-dt * 8);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      const idle = Math.sin(t * 0.6) * 0.05;
      card.rotation.set(cy * 0.12, cx * 0.18 + idle, 0);
    },
  });

  return {
    tilt(x, y) {
      tx = x;
      ty = y;
    },
    dispose() {
      disposed = true;
      remove();
      disposeScene(scene);
    },
  };
}
