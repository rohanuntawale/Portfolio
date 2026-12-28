/** Layout and drag physics for the skill constellation. Coordinates are on a vertical plane. */

export interface StarNode {
  id: string;
  kind: "project" | "skill";
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export const BOUNDS = { x: 8, y: 4.6 };

const PROJECTS: [number, number][] = [
  [-6, -2.4],
  [-5.2, 2.6],
  [0.4, 3.8],
  [5.8, 1.8],
  [4.2, -3.2],
];

const SKILLS: [number, number][] = [
  [1.6, 1.3],
  [-2.6, 0.4],
  [0.2, -0.8],
  [-2.8, -2.6],
  [3.4, -0.6],
];

export function createNodes(projects: string[], skills: string[]): StarNode[] {
  const make = (id: string, kind: StarNode["kind"], [x, y]: [number, number]) => ({ id, kind, x, y, vx: 0, vy: 0 });
  return [
    ...projects.map((id, i) => make(id, "project", PROJECTS[i % PROJECTS.length])),
    ...skills.map((id, i) => make(id, "skill", SKILLS[i % SKILLS.length])),
  ];
}

export type StarEdge = [number, number, number];

export function createEdge(nodes: StarNode[], a: number, b: number): StarEdge {
  return [a, b, Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y)];
}

export function clampToBounds(x: number, y: number) {
  return { x: Math.max(-BOUNDS.x, Math.min(BOUNDS.x, x)), y: Math.max(-BOUNDS.y, Math.min(BOUNDS.y, y)) };
}

const MIN_GAP = 1.8;

/** Pushes crowded nodes apart and springs stretched links back. Returns remaining motion. */
export function stepNodes(nodes: StarNode[], edges: StarEdge[], dragged: number, dt: number): number {
  const k = Math.min(dt, 1 / 30) * 60;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      if (d >= MIN_GAP) continue;
      const push = ((MIN_GAP - d) / d) * 0.08 * k;
      a.vx -= dx * push;
      a.vy -= dy * push;
      b.vx += dx * push;
      b.vy += dy * push;
    }
  }
  for (const [i, j, rest] of edges) {
    const a = nodes[i];
    const b = nodes[j];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 0.001;
    const slack = rest * 0.2;
    const diff = d - rest;
    if (Math.abs(diff) <= slack) continue;
    const f = ((diff - Math.sign(diff) * slack) / d) * 0.006 * k;
    a.vx += dx * f;
    a.vy += dy * f;
    b.vx -= dx * f;
    b.vy -= dy * f;
  }
  let motion = 0;
  const damp = Math.pow(0.85, k);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (i === dragged) {
      n.vx = n.vy = 0;
      continue;
    }
    n.vx *= damp;
    n.vy *= damp;
    n.x = Math.max(-BOUNDS.x, Math.min(BOUNDS.x, n.x + n.vx * k));
    n.y = Math.max(-BOUNDS.y, Math.min(BOUNDS.y, n.y + n.vy * k));
    motion = Math.max(motion, Math.abs(n.vx) + Math.abs(n.vy));
  }
  return motion;
}
