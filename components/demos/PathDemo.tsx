"use client";

import { useMemo, useState } from "react";
import { search } from "@/lib/demos";
import { useInterval } from "@/lib/hooks";
import { PATH_GOAL, PATH_H, PATH_START, PATH_W, randomObstacles } from "@/lib/path-obstacles";
import type { DemoProps } from "./ProjectDemo";

const W = PATH_W;
const H = PATH_H;
const START = PATH_START;
const GOAL = PATH_GOAL;

export default function PathDemo({ inView, reduced }: DemoProps) {
  const [walls, setWalls] = useState(() => new Set<number>());
  const [mode, setMode] = useState<"astar" | "dijkstra">("astar");
  const [traffic, setTraffic] = useState(false);
  const [tick, setTick] = useState(0);
  const [cursor, setCursor] = useState(0);
  useInterval(() => setTick((t) => t + 1), 700, inView && traffic && !reduced);

  const car = (tick % H) * W + 4;
  const grid = useMemo(() => {
    const all = new Set(walls);
    if (traffic) all.add(car);
    return { w: W, h: H, walls: all };
  }, [walls, traffic, car]);
  const astar = useMemo(() => search(grid, START, GOAL, true), [grid]);
  const dijkstra = useMemo(() => search(grid, START, GOAL, false), [grid]);
  const shown = mode === "astar" ? astar : dijkstra;
  const path = new Set(shown.path);
  const seen = new Set(shown.visited);

  const toggle = (i: number) => {
    if (i === START || i === GOAL) return;
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-sm" aria-pressed={mode === "astar"} onClick={() => setMode("astar")}>A*</button>
        <button type="button" className="btn btn-sm" aria-pressed={mode === "dijkstra"} onClick={() => setMode("dijkstra")}>Dijkstra</button>
        <button
          type="button"
          className="btn btn-sm"
          aria-pressed={traffic}
          onClick={() => setTraffic((v) => !v)}
        >
          Moving traffic
        </button>
        {reduced && traffic && (
          <button type="button" className="btn btn-sm" onClick={() => setTick((t) => t + 1)}>Step traffic</button>
        )}
        <button type="button" className="btn btn-sm" onClick={() => setWalls((prev) => randomObstacles(Math.random, prev))}>
          Add obstacles
        </button>
        <button type="button" className="btn btn-sm" onClick={() => { setWalls(new Set()); setTraffic(false); }}>Clear</button>
      </div>
      <div className="grid gap-px bg-hairline" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }} role="group"
        aria-label="Grid. Click a cell, or use the arrow keys and Enter, to add or remove an obstacle."
        onKeyDown={(e) => {
          const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: W, ArrowUp: -W }[e.key];
          if (!d) return;
          e.preventDefault();
          const n = Math.min(W * H - 1, Math.max(0, cursor + d));
          setCursor(n);
          (e.currentTarget.children[n] as HTMLElement).focus();
        }}
      >
        {Array.from({ length: W * H }, (_, i) => {
          const wall = walls.has(i);
          const isCar = traffic && i === car;
          const cls =
            i === START || i === GOAL ? "bg-paper" : isCar ? "bg-warn" : wall ? "bg-dim" : path.has(i) ? "bg-signal" : seen.has(i) ? "bg-[#33386a]" : "bg-ink";
          return (
            <button
              key={i}
              type="button"
              tabIndex={i === cursor ? 0 : -1}
              onFocus={() => setCursor(i)}
              onClick={() => toggle(i)}
              aria-label={`Cell ${(i % W) + 1}, ${Math.floor(i / W) + 1}${wall ? ", obstacle" : ""}`}
              className={`aspect-square ${cls}`}
            />
          );
        })}
      </div>
      <dl className="grid grid-cols-3 gap-2 font-data text-sm" data-testid="path-stats">
        <div><dt className="text-[11px] text-dim">A* explored</dt><dd>{astar.visited.length}</dd></div>
        <div><dt className="text-[11px] text-dim">Dijkstra explored</dt><dd>{dijkstra.visited.length}</dd></div>
        <div><dt className="text-[11px] text-dim">Route length</dt><dd>{astar.path.length ? astar.path.length - 1 : "Blocked"}</dd></div>
      </dl>
      <p className="text-sm text-dim">Click cells to add obstacles, or use Add obstacles for a new random layout. Shaded cells are the ones the search explored.</p>
    </div>
  );
}
