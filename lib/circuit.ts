/** Layout and drag physics for the landing-page circuit. Coordinates are in world units on the ground plane. */

export interface CircuitNode {
  id: string;
  kind: "project" | "skill";
  x: number;
  z: number;
  vx: number;
  vz: number;
}

export interface Bounds {
  x: number;
  z: number;
}

export const BOUNDS: Bounds = { x: 8.6, z: 4 };

/** Starting corners of the lap, in project order. */
const CORNERS: [number, number][] = [
  [-5.6, 2.8],
  [-7.4, -1.7],
  [-0.8, -3.3],
  [6.8, -1.9],
  [4.6, 2.9],
];

/** Skill posts sit in the infield. */
const POSTS: [number, number][] = [
  [1.4, -1.3],
  [-3.6, -0.7],
  [0.0, 0.6],
  [-2.8, 1.6],
  [3.4, 0.8],
];

export function createNodes(projects: string[], skills: string[]): CircuitNode[] {
  const make = (id: string, kind: CircuitNode["kind"], [x, z]: [number, number]) => ({ id, kind, x, z, vx: 0, vz: 0 });
  return [
    ...projects.map((id, i) => make(id, "project", CORNERS[i % CORNERS.length])),
    ...skills.map((id, i) => make(id, "skill", POSTS[i % POSTS.length])),
  ];
}

const MIN_GAP = 1.7;

export type CircuitEdge = [number, number, number?];

/** Link with its resting length taken from the starting layout. */
export function createEdge(nodes: CircuitNode[], a: number, b: number): CircuitEdge {
  return [a, b, Math.hypot(nodes[a].x - nodes[b].x, nodes[a].z - nodes[b].z) + 0.4];
}

/**
 * Advances the simulation. Nodes push apart when crowded and are pulled
 * gently by their links while one of them is being dragged. Returns the
 * remaining motion so callers can stop simulating once settled.
 */
export function stepCircuit(
  nodes: CircuitNode[],
  edges: CircuitEdge[],
  dragged: number,
  dt: number,
  bounds: Bounds = BOUNDS,
): number {
  const k = Math.min(dt, 1 / 30) * 60;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz) || 0.001;
      if (d >= MIN_GAP) continue;
      const push = ((MIN_GAP - d) / d) * 0.08 * k;
      a.vx -= dx * push;
      a.vz -= dz * push;
      b.vx += dx * push;
      b.vz += dz * push;
    }
  }
  if (dragged >= 0) {
    const src = nodes[dragged];
    // Neighbouring corners ease toward a dragged corner to keep the lap smooth.
    if (src.kind === "project") {
      const corners = nodes.reduce((c, n) => c + (n.kind === "project" ? 1 : 0), 0);
      for (const off of [-1, 1]) {
        const n = nodes[(dragged + off + corners) % corners];
        const dx = src.x - n.x;
        const dz = src.z - n.z;
        const d = Math.hypot(dx, dz) || 0.001;
        const rest = 10.6;
        if (d > rest) {
          const pull = ((d - rest) / d) * 0.01 * k;
          n.vx += dx * pull;
          n.vz += dz * pull;
        }
      }
    }
    for (const [i, j, len] of edges) {
      const other = i === dragged ? j : j === dragged ? i : -1;
      if (other < 0) continue;
      const n = nodes[other];
      const dx = src.x - n.x;
      const dz = src.z - n.z;
      const d = Math.hypot(dx, dz) || 0.001;
      const rest = len ?? 3.4;
      if (d > rest) {
        const pull = ((d - rest) / d) * 0.012 * k;
        n.vx += dx * pull;
        n.vz += dz * pull;
      }
    }
  }
  let motion = 0;
  const damp = Math.pow(0.82, k);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (i === dragged) {
      n.vx = n.vz = 0;
      continue;
    }
    n.vx *= damp;
    n.vz *= damp;
    n.x += n.vx * k;
    n.z += n.vz * k;
    n.x = Math.max(-bounds.x, Math.min(bounds.x, n.x));
    n.z = Math.max(-bounds.z, Math.min(bounds.z, n.z));
    motion = Math.max(motion, Math.abs(n.vx) + Math.abs(n.vz));
  }
  return motion;
}

/** Moves a dragged node and carries its neighbours part of the way. */
export function moveNode(nodes: CircuitNode[], edges: CircuitEdge[], i: number, x: number, z: number, bounds: Bounds = BOUNDS) {
  const n = nodes[i];
  const c = clampToBounds(x, z, bounds);
  const dx = c.x - n.x;
  const dz = c.z - n.z;
  n.x = c.x;
  n.z = c.z;
  const carry = (j: number, f: number) => {
    const o = nodes[j];
    const t = clampToBounds(o.x + dx * f, o.z + dz * f, bounds);
    o.x = t.x;
    o.z = t.z;
  };
  for (const [a, b] of edges) {
    if (a === i) carry(b, n.kind === "project" ? 0.3 : 0.15);
    else if (b === i) carry(a, n.kind === "project" ? 0.3 : 0.15);
  }
  if (n.kind === "project") {
    const corners = nodes.reduce((k, m) => k + (m.kind === "project" ? 1 : 0), 0);
    carry((i + 1) % corners, 0.15);
    carry((i - 1 + corners) % corners, 0.15);
  }
}

export function clampToBounds(x: number, z: number, bounds: Bounds = BOUNDS) {
  return { x: Math.max(-bounds.x, Math.min(bounds.x, x)), z: Math.max(-bounds.z, Math.min(bounds.z, z)) };
}

/** Closed Catmull-Rom spline through the corners, written into `out` as x,z pairs. */
export function sampleLoop(points: { x: number; z: number }[], out: Float32Array): Float32Array {
  const n = points.length;
  const count = out.length / 2;
  for (let s = 0; s < count; s++) {
    const u = (s / count) * n;
    const i = Math.floor(u);
    const t = u - i;
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const t2 = t * t;
    const t3 = t2 * t;
    const cr = (a: number, b: number, c: number, d: number) =>
      0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
    out[s * 2] = cr(p0.x, p1.x, p2.x, p3.x);
    out[s * 2 + 1] = cr(p0.z, p1.z, p2.z, p3.z);
  }
  return out;
}
