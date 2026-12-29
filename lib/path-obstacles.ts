import { search } from "@/lib/demos";

export const PATH_W = 16;
export const PATH_H = 10;
export const PATH_START = 4 * PATH_W + 1;
export const PATH_GOAL = 5 * PATH_W + 14;

const CELLS = PATH_W * PATH_H;
const FIXED = new Set(
  [2, 3, 4, 5, 6, 7].map((y) => y * PATH_W + 7).concat([0, 1, 2, 3].map((y) => y * PATH_W + 11)),
);

function sameWalls(a: Set<number>, b: Set<number>) {
  if (a.size !== b.size) return false;
  for (const cell of a) if (!b.has(cell)) return false;
  return true;
}

function scatter(rng: () => number) {
  const walls = new Set<number>();
  const density = 0.14 + rng() * 0.16;
  for (let i = 0; i < CELLS; i++) {
    if (i === PATH_START || i === PATH_GOAL) continue;
    if (rng() < density) walls.add(i);
  }
  const segments = 1 + Math.floor(rng() * 3);
  for (let s = 0; s < segments; s++) {
    const horizontal = rng() < 0.5;
    const len = 2 + Math.floor(rng() * 4);
    let x = Math.floor(rng() * PATH_W);
    let y = Math.floor(rng() * PATH_H);
    for (let k = 0; k < len; k++) {
      const i = y * PATH_W + x;
      if (i !== PATH_START && i !== PATH_GOAL) walls.add(i);
      if (horizontal) x = (x + 1) % PATH_W;
      else y = (y + 1) % PATH_H;
    }
  }
  return walls;
}

/** Fresh environmental obstacles. Start and goal stay open. Each call is a new layout. */
export function randomObstacles(rng: () => number = Math.random, previous?: Set<number>): Set<number> {
  let fallback = scatter(rng);
  for (let attempt = 0; attempt < 16; attempt++) {
    const walls = scatter(rng);
    fallback = walls;
    if (walls.size === 0) continue;
    if (sameWalls(walls, FIXED)) continue;
    if (previous && sameWalls(walls, previous)) continue;
    const open = search({ w: PATH_W, h: PATH_H, walls }, PATH_START, PATH_GOAL, true).path.length > 0;
    if (open || attempt >= 10) return walls;
  }
  fallback.delete(PATH_START);
  fallback.delete(PATH_GOAL);
  if (fallback.size === 0 || sameWalls(fallback, FIXED) || (previous && sameWalls(fallback, previous))) {
    fallback.add(2 * PATH_W + 8);
  }
  return fallback;
}
