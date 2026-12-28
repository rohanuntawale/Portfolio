"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { graphEdges, graphNodes, neighbors, skillAreas } from "@/data/graph";
import { projects } from "@/data/projects";
import { BOUNDS, createEdge, createNodes, sampleLoop } from "@/lib/circuit";
import { useStage } from "@/components/stage/StageProvider";
import type { CircuitScene } from "@/components/stage/circuit-scene";

const fresh = () =>
  createNodes(
    projects.map((p) => p.id),
    skillAreas.map((s) => s.id),
  );

const SHORT: Record<string, string> = {
  llm: "LLMs & RAG",
  realtime: "Real-time A/V",
  backend: "Backend",
  hardware: "Hardware",
  algorithms: "Algorithms",
};

function FallbackCircuit() {
  const nodes = fresh();
  const loop = sampleLoop(nodes.filter((n) => n.kind === "project"), new Float32Array(240));
  const sx = (x: number) => ((x + BOUNDS.x + 1) / (BOUNDS.x * 2 + 2)) * 100;
  const sy = (z: number) => ((z + BOUNDS.z + 1) / (BOUNDS.z * 2 + 2)) * 100;
  let d = "";
  for (let i = 0; i < loop.length; i += 2) d += `${i ? "L" : "M"}${sx(loop[i]).toFixed(2)} ${sy(loop[i + 1]).toFixed(2)} `;
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={d + "Z"} fill="none" stroke="var(--color-paper)" strokeOpacity="0.5" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {graphNodes.map((g, i) => (
        <Link
          key={g.id}
          href={g.href}
          style={{ left: `${sx(nodes[i].x)}%`, top: `${sy(nodes[i].z)}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap border border-hairline bg-ink px-1.5 py-0.5 text-xs hover:border-signal"
        >
          {g.kind === "project" ? `${i + 1} ${g.label}` : SHORT[g.id] ?? g.label}
        </Link>
      ))}
    </div>
  );
}

export default function BrainGraph() {
  const { stage, quality } = useStage();
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const sceneRef = useRef<CircuitScene | null>(null);
  const dragRef = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [active, setActive] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  const edges = useMemo(() => {
    const nodes = fresh();
    const idx = new Map(nodes.map((n, i) => [n.id, i]));
    return graphEdges.map(([a, b]) => createEdge(nodes, idx.get(a)!, idx.get(b)!));
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !stage) return;
    let cancelled = false;
    import("@/components/stage/circuit-scene").then(({ createCircuitScene }) => {
      if (cancelled) return;
      sceneRef.current = createCircuitScene(stage, host, fresh(), edges, () => labelRefs.current);
      setReady(true);
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [stage, edges]);

  const focusNode = useCallback((i: number | null) => {
    setActive(i);
    sceneRef.current?.setActive(i ?? -1);
  }, []);

  const activeNode = active === null ? null : graphNodes[active];
  const lit = new Set(activeNode ? [activeNode.id, ...neighbors(activeNode.id)] : []);
  const project = activeNode?.kind === "project" ? projects[active!] : null;

  const onDown = (i: number, e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.button !== 0) return;
    dragRef.current = { i, x: e.clientX, y: e.clientY, moved: false };
    suppressClick.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
      d.moved = true;
      sceneRef.current?.beginDrag(d.i, d.x, d.y);
      focusNode(d.i);
    }
    sceneRef.current?.drag(e.clientX, e.clientY);
  };
  const onUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d?.moved) {
      suppressClick.current = true;
      sceneRef.current?.endDrag();
    }
  };
  const onKey = (i: number, e: React.KeyboardEvent) => {
    suppressClick.current = false;
    const step = 0.5;
    const dirs: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const dir = dirs[e.key];
    if (!dir) return;
    e.preventDefault();
    sceneRef.current?.nudge(i, dir[0], dir[1]);
  };

  return (
    <section aria-label="Projects and skills circuit" className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3 pb-2">
        <p className="font-data text-[11px] uppercase tracking-wider text-dim">
          <span className="text-paper">Circuit</span> · {projects.length} corners · {skillAreas.length} marshal posts
        </p>
        {quality !== "none" && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => sceneRef.current?.reset(fresh())}
            aria-label="Reset circuit layout"
          >
            Reset
          </button>
        )}
      </div>
      <div
        ref={hostRef}
        data-testid="circuit"
        data-ready={ready}
        className="relative h-[480px] overflow-hidden border border-hairline sm:h-[500px] lg:h-auto lg:min-h-0 lg:flex-1"
      >
        {quality === "none" ? (
          <FallbackCircuit />
        ) : (
          <ul aria-describedby="circuit-help">
            {graphNodes.map((g, i) => {
              const on = active === i;
              const near = lit.has(g.id);
              const isProject = g.kind === "project";
              return (
                <li key={g.id}>
                  <Link
                    ref={(el) => {
                      labelRefs.current[i] = el;
                    }}
                    href={g.href}
                    draggable={false}
                    data-node={g.id}
                    aria-label={isProject ? `Corner ${i + 1}: ${g.label}` : `Marshal post: ${g.label}`}
                    onPointerDown={(e) => onDown(i, e)}
                    onPointerMove={onMove}
                    onPointerUp={onUp}
                    onPointerCancel={onUp}
                    onClick={(e) => {
                      if (suppressClick.current) {
                        e.preventDefault();
                        suppressClick.current = false;
                      }
                    }}
                    onKeyDown={(e) => onKey(i, e)}
                    onMouseEnter={() => focusNode(i)}
                    onMouseLeave={() => !dragRef.current && focusNode(null)}
                    onFocus={() => focusNode(i)}
                    onBlur={() => focusNode(null)}
                    style={{ visibility: "hidden" }}
                    className={`absolute left-0 top-0 flex cursor-grab touch-none select-none items-center whitespace-nowrap border leading-none will-change-transform active:cursor-grabbing ${
                      isProject ? "text-xs font-semibold sm:text-[13px]" : "px-1.5 py-1 text-[10px] sm:text-[11px]"
                    } ${
                      on
                        ? "z-20 border-signal bg-signal text-ink"
                        : near
                          ? "z-10 border-timing bg-ink text-paper"
                          : active !== null
                            ? "border-hairline bg-ink text-dim"
                            : isProject
                              ? "z-10 border-paper/40 bg-ink text-paper"
                              : "border-hairline bg-ink/90 text-dim"
                    }`}
                  >
                    {isProject ? (
                      <>
                        <span className={`px-1.5 py-1 font-data text-[11px] ${on ? "bg-ink text-signal" : "bg-signal text-ink"}`}>
                          {i + 1}
                        </span>
                        <span className="px-1.5 py-1 sm:px-2">{g.label}</span>
                      </>
                    ) : (
                      SHORT[g.id] ?? g.label
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <p id="circuit-help" className="mt-2 line-clamp-2 h-[2.75em] shrink-0 text-sm leading-snug text-dim" aria-live="polite">
        {project ? (
          <>
            <span className="font-semibold text-paper">{project.title}</span> · {project.tagline}
          </>
        ) : activeNode ? (
          <>
            <span className="font-semibold text-paper">{activeNode.label}</span> · used in{" "}
            {neighbors(activeNode.id)
              .map((id) => graphNodes.find((n) => n.id === id)?.label)
              .join(", ")}
          </>
        ) : quality === "none" ? (
          "Pick a corner to open a project."
        ) : (
          "Drag a corner to reshape the lap, or click to open it. Arrow keys move a focused node."
        )}
      </p>
    </section>
  );
}
