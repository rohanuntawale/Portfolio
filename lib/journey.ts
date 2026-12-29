/** Camera stops for the scroll-driven world on the landing page. */

export type Vec3 = [number, number, number];

export interface Stop {
  id: string;
  camera: Vec3;
  look: Vec3;
  /** 0 is sunset, 1 is night. */
  night: number;
}

/** Where each project island floats. */
export const ISLANDS: Vec3[] = [
  [9, 2, -40],
  [-10, 4, -78],
  [10, 6, -116],
  [-10, 8, -154],
  [6, 90, -192],
];

export const HERO: Vec3 = [5, 3.4, -6];
export const CONSTELLATION: Vec3 = [0, 22, -240];
export const FINALE: Vec3 = [0, 46, -340];

export const stops: Stop[] = [
  { id: "hero", camera: [0, 3.8, 6], look: [0.6, 3.6, -6], night: 0 },
  ...ISLANDS.slice(0, 4).map(([x, y, z], i): Stop => ({
    id: `island-${i}`,
    camera: [x > 0 ? x - 10 : x + 10, y + 3.8, z + 14],
    look: [x > 0 ? x - 3.5 : x + 3.5, y + 1.8, z],
    night: 0.15 + i * 0.17,
  })),
  // Autopilot: chasing the spaceship through open space.
  { id: "island-4", camera: [ISLANDS[4][0] + 2.5, ISLANDS[4][1] + 3.2, ISLANDS[4][2] + 11], look: [ISLANDS[4][0] - 5.5, ISLANDS[4][1] + 0.5, ISLANDS[4][2] - 3], night: 1 },
  { id: "skills", camera: [0, 22, -222], look: [0, 22, -240], night: 1 },
  { id: "finale", camera: [0, 28, -282], look: [0, 38, -340], night: 1 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Maps scroll position to a fractional stop index. Each stop holds while its
 * section is centred, so content can be read before the camera moves on.
 */
export function stopAt(scroll: number, anchors: number[]): number {
  if (scroll <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (scroll < b) {
      const t = (scroll - a) / Math.max(1, b - a);
      const hold = 0.18;
      const u = Math.min(1, Math.max(0, (t - hold) / (1 - 2 * hold)));
      return i + smooth(u);
    }
  }
  return anchors.length - 1;
}

export function sampleStop(f: number, camera: Vec3, look: Vec3): number {
  const i = Math.min(stops.length - 1, Math.max(0, Math.floor(f)));
  const j = Math.min(stops.length - 1, i + 1);
  const t = f - i;
  const A = stops[i];
  const B = stops[j];
  for (let k = 0; k < 3; k++) {
    camera[k] = lerp(A.camera[k], B.camera[k], t);
    look[k] = lerp(A.look[k], B.look[k], t);
  }
  // Lift the camera slightly mid-flight.
  camera[1] += Math.sin(t * Math.PI) * 3;
  return lerp(A.night, B.night, t);
}

/** A camera view behind one of the inner pages. */
export interface View extends Stop {
  /** Which landing stop's scenery and lighting this view borrows. */
  scene: number;
}

/** Frames an island on the right of the screen, leaving the left for text. */
function islandView(i: number): View {
  const [x, y, z] = ISLANDS[i];
  if (i === 4) return { id: `island-${i}`, camera: [x + 3, y + 4, z + 15], look: [x - 8, y + 0.5, z - 3], night: 1, scene: 5 };
  const side = x > 0 ? -1 : 1;
  const cx = x + side * 12;
  const cz = z + 19;
  const dx = x - cx;
  const dz = z - cz;
  const len = Math.hypot(dx, dz);
  // Shift the focus to the camera's left so the island sits on the right.
  const shift = 8.5;
  return {
    id: `island-${i}`,
    camera: [cx, y + 4.5, cz],
    look: [x + (dz / len) * shift, y + 1.6, z - (dx / len) * shift],
    night: stops[i + 1].night,
    scene: i + 1,
  };
}

export const views: Record<string, View> = Object.fromEntries(
  (
    [
      { id: "valley", camera: [-6, 14, 0], look: [-16, 0, -60], night: 0.1, scene: 0.6 },
      ...ISLANDS.map((_, i) => islandView(i)),
      { id: "sunset", camera: [12, 9, 22], look: [-4, 5, -50], night: 0.05, scene: 0.4 },
      { id: "dusk", camera: [-12, 14, -50], look: [-2, 6, -120], night: 0.4, scene: 2.5 },
      { id: "twilight", camera: [12, 18, -100], look: [-4, 8, -170], night: 0.7, scene: 3.6 },
      { id: "stars", camera: [0, 26, -200], look: [-10, 22, -240], night: 1, scene: 6 },
      { id: "planet", camera: [-6, 30, -270], look: [-22, 40, -340], night: 1, scene: 7 },
      { id: "night", camera: [0, 30, -200], look: [0, 26, -300], night: 1, scene: 4.2 },
    ] as View[]
  ).map((v) => [v.id, v]),
);

/** Blends along a list of views, like `sampleStop`. Returns the night and scene values. */
export function sampleView(list: View[], f: number, camera: Vec3, look: Vec3): { night: number; scene: number } {
  const i = Math.min(list.length - 1, Math.max(0, Math.floor(f)));
  const j = Math.min(list.length - 1, i + 1);
  const t = f - i;
  const A = list[i];
  const B = list[j];
  for (let k = 0; k < 3; k++) {
    camera[k] = lerp(A.camera[k], B.camera[k], t);
    look[k] = lerp(A.look[k], B.look[k], t);
  }
  camera[1] += Math.sin(t * Math.PI) * 2;
  return { night: lerp(A.night, B.night, t), scene: lerp(A.scene, B.scene, t) };
}

/** Maps scroll to a fractional view index, holding each view through most of its section. */
export function viewAt(scroll: number, anchors: number[]): number {
  if (anchors.length < 2 || scroll <= anchors[0]) return 0;
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (scroll < b) {
      const span = Math.max(1, b - a);
      // Move only in the last stretch before the next section.
      const travel = Math.min(span, 500);
      const u = Math.min(1, Math.max(0, (scroll - (b - travel)) / travel));
      return i + smooth(u);
    }
  }
  return anchors.length - 1;
}
