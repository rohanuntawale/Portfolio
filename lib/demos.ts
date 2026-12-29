/* Pure logic behind the project demos. */

/* ---------- Autopilot: grid search ---------- */

export interface Grid {
  w: number;
  h: number;
  walls: Set<number>;
}

export interface SearchResult {
  path: number[];
  visited: number[];
}

export function search(grid: Grid, start: number, goal: number, heuristic: boolean): SearchResult {
  const { w, h, walls } = grid;
  const gx = goal % w;
  const gy = Math.floor(goal / w);
  const est = (i: number) => (heuristic ? Math.abs((i % w) - gx) + Math.abs(Math.floor(i / w) - gy) : 0);
  const cost = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const closed = new Set<number>();
  const open: { i: number; f: number; g: number }[] = [{ i: start, f: est(start), g: 0 }];
  const visited: number[] = [];

  while (open.length) {
    let best = 0;
    for (let k = 1; k < open.length; k++) {
      const a = open[k];
      const b = open[best];
      if (a.f < b.f || (a.f === b.f && a.g > b.g)) best = k;
    }
    const cur = open.splice(best, 1)[0];
    if (closed.has(cur.i)) continue;
    closed.add(cur.i);
    visited.push(cur.i);
    if (cur.i === goal) {
      const path = [goal];
      while (path[0] !== start) path.unshift(prev.get(path[0])!);
      return { path, visited };
    }
    const x = cur.i % w;
    const y = Math.floor(cur.i / w);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = ny * w + nx;
      if (walls.has(n) || closed.has(n)) continue;
      const g = cur.g + 1;
      if (g < (cost.get(n) ?? Infinity)) {
        cost.set(n, g);
        prev.set(n, cur.i);
        open.push({ i: n, f: g + est(n), g });
      }
    }
  }
  return { path: [], visited };
}

/* ---------- Qwen-Gate: rate-limited routing ---------- */

export interface GateRequest {
  id: number;
  priority: number;
}

export interface Account {
  name: string;
  budget: number;
  used: number;
  served: number;
}

export interface GateState {
  accounts: Account[];
  queue: GateRequest[];
  tick: number;
  nextId: number;
}

export const GATE_WINDOW = 10;

export function newGate(): GateState {
  return {
    accounts: ["A", "B", "C"].map((name) => ({ name, budget: 4, used: 0, served: 0 })),
    queue: [],
    tick: 0,
    nextId: 1,
  };
}

export function enqueue(s: GateState, count: number, priority = 0): GateState {
  const added = Array.from({ length: count }, (_, i) => ({ id: s.nextId + i, priority }));
  const queue = [...s.queue, ...added].sort((a, b) => b.priority - a.priority || a.id - b.id);
  return { ...s, queue, nextId: s.nextId + count };
}

/** Advances one tick, routing up to two queued requests to the least-used account. */
export function stepGate(s: GateState): GateState {
  const tick = s.tick + 1;
  const accounts = s.accounts.map((a) => ({ ...a, used: tick % GATE_WINDOW === 0 ? 0 : a.used }));
  const queue = [...s.queue];
  for (let n = 0; n < 2 && queue.length; n++) {
    const free = accounts.filter((a) => a.used < a.budget).sort((a, b) => a.used - b.used)[0];
    if (!free) break;
    queue.shift();
    free.used++;
    free.served++;
  }
  return { ...s, accounts, queue, tick };
}

/* ---------- SecondBrain: keyword retrieval ---------- */

export interface Passage {
  note: string;
  heading: string;
  text: string;
}

export const vault: Passage[] = [
  { note: "RAG Basics", heading: "Why use RAG", text: "RAG, retrieval-augmented generation, answers from your own notes. The model looks up passages first, so it can cite a source and is less likely to invent one." },
  { note: "RAG Basics", heading: "The pipeline", text: "Split documents into passages, turn each passage into a vector, store the vectors, fetch the top matches for the question, then write an answer from those passages." },
  { note: "RAG Basics", heading: "Embeddings", text: "SecondBrain embeds chunks with all-MiniLM-L6-v2, a small sentence model, and combines that vector search with BM25 keyword search." },
  { note: "MCP Basics", heading: "What MCP is", text: "MCP stands for Model Context Protocol. It is an open standard that lets a language model call tools and read outside data." },
  { note: "MCP Basics", heading: "Tools", text: "An MCP server exposes tools, named functions the model can call. SecondBrain exposes search_notes, create_note, suggest_tags and add_link." },
  { note: "Welcome", heading: "Two ways to use it", text: "You can open SecondBrain in a Streamlit web app, or from Claude Desktop through the MCP server. Both use the same core engine." },
  { note: "Welcome", heading: "Models", text: "The language model can be Groq in the cloud or a local Ollama model. Retrieval still works with no model configured." },
];

const STOP = new Set(["the", "a", "an", "is", "of", "to", "and", "what", "how", "does", "do", "in", "it", "can", "i", "for", "with", "which", "are", "why", "use"]);

export function tokens(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t));
}

/** BM25-style ranking of vault passages. */
export function retrieve(query: string, k = 2): { passage: Passage; score: number }[] {
  const q = [...new Set(tokens(query))];
  const docs = vault.map((p) => tokens(`${p.note} ${p.heading} ${p.text}`));
  const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length;
  return vault
    .map((passage, i) => {
      const d = docs[i];
      let score = 0;
      for (const t of q) {
        const tf = d.filter((x) => x === t).length;
        if (!tf) continue;
        const df = docs.filter((x) => x.includes(t)).length;
        const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
        score += (idf * tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * d.length) / avg));
      }
      return { passage, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

/* ---------- SpeakTwin: pitch ---------- */

/** Autocorrelation pitch estimate in Hz, or 0 for silence. */
export function estimatePitch(buf: Float32Array, rate: number): number {
  let rms = 0;
  for (const v of buf) rms += v * v;
  if (Math.sqrt(rms / buf.length) < 0.01) return 0;
  const minLag = Math.floor(rate / 400);
  const maxLag = Math.min(buf.length - 1, Math.floor(rate / 70));
  let best = 0;
  let bestLag = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let c = 0;
    for (let i = 0; i + lag < buf.length; i++) c += buf[i] * buf[i + lag];
    c /= buf.length - lag;
    if (c > best) {
      best = c;
      bestLag = lag;
    }
  }
  return bestLag ? rate / bestLag : 0;
}
