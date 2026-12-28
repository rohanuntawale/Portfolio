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
export const DRONE_PAD: Vec3 = [22.5, 18, -290];
export const FINALE: Vec3 = [0, 46, -380];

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
  { id: "drone", camera: [20, 21, -280.5], look: [20, 19, -290], night: 1 },
  { id: "finale", camera: [0, 28, -322], look: [0, 38, -380], night: 1 },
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
