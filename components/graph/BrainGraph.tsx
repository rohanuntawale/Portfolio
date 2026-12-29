"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { graphNodes, neighbors } from "@/data/graph";
import { projects } from "@/data/projects";
import { freshNodes, useWorld } from "@/components/stage/WorldProvider";

const SHORT: Record<string, string> = {
  llm: "LLMs & RAG",
  realtime: "Real-time A/V",
  backend: "Backend",
  hardware: "Hardware",
  algorithms: "Algorithms",
};

export default function BrainGraph() {
  const { world, quality, nodeLabels } = useWorld();
  const sectionRef = useRef<HTMLElement>(null);
  const dragRef = useRef<{ i: number; x: number; y: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [active, setActive] = useState<number | null>(null);

  const focusNode = useCallback(
    (i: number | null) => {
      setActive(i);
      world?.setActive(i ?? -1);
    },
    [world],
  );

  const activeNode = active === null ? null : graphNodes[active];
  const lit = new Set(activeNode ? [activeNode.id, ...neighbors(activeNode.id)] : []);
  const project = activeNode?.kind === "project" ? projects[active!] : null;

  const onDown = (i: number, e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.button !== 0) return;
    dragRef.current = { i, x: e.clientX, y: e.clientY, moved: false };
    suppressClick.current = false;
    delete e.currentTarget.dataset.dragged;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
      d.moved = true;
      e.currentTarget.dataset.dragged = "1";
      world?.beginDrag(d.i, d.x, d.y);
      focusNode(d.i);
    }
    world?.drag(e.clientX, e.clientY);
  };
  const onUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d?.moved) {
      suppressClick.current = true;
      world?.endDrag();
    }
  };
  const onKey = (i: number, e: React.KeyboardEvent) => {
    suppressClick.current = false;
    delete (e.currentTarget as HTMLElement).dataset.dragged;
    const step = 0.5;
    const dirs: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const dir = dirs[e.key];
    if (!dir) return;
    e.preventDefault();
    world?.nudge(i, dir[0], dir[1]);
  };

  return (
    <section
      ref={sectionRef}
      id="skills-map"
      data-stop
      data-testid="graph-region"
      aria-labelledby="skills-title"
      className={quality === "none" ? "relative" : "relative h-[160vh]"}
    >
      <div className={quality === "none" ? "mx-auto flex max-w-3xl flex-col px-5 py-12" : "sticky top-0 flex h-dvh flex-col justify-between px-5 pb-6 pt-24 md:px-10"}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="shadow-text">
          <p className="eyebrow text-accent">Constellation</p>
          <h2 id="skills-title" className="heading mt-2 text-4xl md:text-6xl">How it all connects</h2>
        </div>
        {quality !== "none" && (
          <button type="button" className="btn btn-sm" onClick={() => world?.reset(freshNodes())} aria-label="Reset constellation">
            Reset
          </button>
        )}
      </div>

      {quality === "none" ? (
        <ul className="my-8 flex flex-wrap gap-2">
          {graphNodes.map((g) => (
            <li key={g.id}>
              <Link href={g.href} className="btn btn-sm">{g.label}</Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul aria-describedby="graph-help" className="pointer-events-none fixed inset-0 z-20">
          {graphNodes.map((g, i) => {
            const on = active === i;
            const near = lit.has(g.id);
            const isProject = g.kind === "project";
            return (
              <li key={g.id}>
                <Link
                  ref={(el) => {
                    nodeLabels.current[i] = el;
                  }}
                  href={g.href}
                  draggable={false}
                  data-node={g.id}
                  data-show="off"
                  aria-label={isProject ? `Project: ${g.label}` : `Skill: ${g.label}`}
                  onPointerDown={(e) => onDown(i, e)}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  onClick={(e) => {
                    if (suppressClick.current) {
                      e.preventDefault();
                      suppressClick.current = false;
                      delete e.currentTarget.dataset.dragged;
                    }
                  }}
                  onKeyDown={(e) => onKey(i, e)}
                  onMouseEnter={() => focusNode(i)}
                  onMouseLeave={() => !dragRef.current && focusNode(null)}
                  onFocus={(e) => {
                    if (e.currentTarget.dataset.show === "off") sectionRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
                    focusNode(i);
                  }}
                  onBlur={() => focusNode(null)}
                  className={`absolute left-0 top-0 cursor-grab touch-none select-none whitespace-nowrap rounded-full border px-2.5 py-1 leading-none transition-opacity duration-200 will-change-transform before:absolute before:left-1/2 before:top-0 before:h-10 before:w-10 before:-translate-x-1/2 before:-translate-y-full active:cursor-grabbing data-[show=off]:opacity-0 data-[show=on]:pointer-events-auto ${
                    isProject ? "text-xs font-bold sm:text-sm" : "font-data text-[10px] sm:text-[11px]"
                  } ${
                    on
                      ? "z-20 border-signal bg-signal text-ink"
                      : near
                        ? "z-10 border-accent bg-ink text-paper"
                        : active !== null
                          ? "border-hairline bg-ink/80 text-dim"
                          : "border-paper/25 bg-ink/80 text-paper"
                  }`}
                >
                  {isProject ? g.label : SHORT[g.id] ?? g.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <p id="graph-help" className="shadow-text mx-auto min-h-[2.8em] max-w-2xl text-center text-sm text-paper/90" aria-live="polite">
        {project ? (
          <>
            <span className="font-bold">{project.title}</span> · {project.tagline}
          </>
        ) : activeNode ? (
          <>
            <span className="font-bold">{activeNode.label}</span> · used in{" "}
            {neighbors(activeNode.id).map((id) => graphNodes.find((n) => n.id === id)?.label).join(", ")}
          </>
        ) : quality === "none" ? (
          "Pick a project or skill to open it."
        ) : (
          "Drag a star to rearrange the constellation, or click one to open it."
        )}
      </p>
      </div>
    </section>
  );
}
