"use client";

import { useState } from "react";
import Link from "next/link";
import { graphEdges, neighbors, skillAreas } from "@/data/graph";
import { projects } from "@/data/projects";

const ROWS = Math.max(projects.length, skillAreas.length);

/** Orthogonal route between a project row and a skill row, in a 100×100 box. */
function route(from: number, to: number, lane: number) {
  const y1 = ((from + 0.5) / ROWS) * 100;
  const y2 = ((to + 0.5) / ROWS) * 100;
  const x = 18 + (lane / Math.max(1, graphEdges.length - 1)) * 64;
  return `M0 ${y1} H${x} V${y2} H100`;
}

export default function BrainGraph() {
  const [active, setActive] = useState<string | null>(null);
  const lit = new Set(active ? [active, ...neighbors(active)] : []);
  const focusProps = (id: string) => ({
    onMouseEnter: () => setActive(id),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(id),
    onBlur: () => setActive(null),
  });
  const nodeClass = (id: string) =>
    `flex h-full items-center border px-3 transition-colors ${
      active === id
        ? "border-signal bg-signal text-ink"
        : lit.has(id)
          ? "border-signal bg-raised text-paper"
          : active
            ? "border-hairline bg-ink text-dim"
            : "border-hairline bg-raised text-paper"
    }`;

  const edges = graphEdges.map(([p, s], i) => ({
    key: `${p}-${s}`,
    d: route(
      projects.findIndex((x) => x.id === p),
      skillAreas.findIndex((x) => x.id === s),
      i,
    ),
    on: active === p || active === s,
  }));

  return (
    <figure className="flex h-full flex-col" aria-label="Map of projects and the skills they use">
      <figcaption className="mb-3 flex items-baseline justify-between gap-3 text-sm text-dim">
        <span>Projects and what they use</span>
        <span className="hidden sm:inline">Hover or tab to trace a link</span>
      </figcaption>
      <div className="grid min-h-[340px] flex-1 lg:min-h-0 grid-cols-[minmax(0,1.15fr)_minmax(48px,0.7fr)_minmax(0,1fr)]">
        <ul className="grid" style={{ gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
          {projects.map((p) => (
            <li key={p.id} className="py-1">
              <Link href={`/projects#${p.id}`} className={`${nodeClass(p.id)} gap-3`} {...focusProps(p.id)}>
                <span className="font-data text-xs opacity-70">{p.index}</span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{p.title}</span>
                  <span className="hidden truncate text-xs opacity-70 sm:block">{p.category}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden="true">
          {[...edges].sort((a, b) => Number(a.on) - Number(b.on)).map((e) => (
            <path
              key={e.key}
              d={e.d}
              fill="none"
              vectorEffect="non-scaling-stroke"
              stroke={e.on ? "var(--color-signal)" : "var(--color-dim)"}
              strokeOpacity={e.on ? 1 : active ? 0.18 : 0.45}
              strokeWidth={e.on ? 2 : 1}
            />
          ))}
        </svg>
        <ul className="grid" style={{ gridTemplateRows: `repeat(${ROWS}, 1fr)` }}>
          {skillAreas.map((s) => (
            <li key={s.id} className="flex items-center">
              <Link
                href="/about#skills"
                className={`${nodeClass(s.id)} !h-auto min-h-10 w-full py-2 text-sm`}
                {...focusProps(s.id)}
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
