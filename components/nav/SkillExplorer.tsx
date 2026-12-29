"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { projects, TINTS, type ProjectId } from "@/data/projects";
import { skillGroups } from "@/data/skills";

/** Filters the skill groups by the project that uses them. */
export default function SkillExplorer() {
  const [pick, setPick] = useState<ProjectId | null>(null);
  const index = projects.findIndex((p) => p.id === pick);
  const color = index >= 0 ? TINTS[index] : "#5ee0c8";

  return (
    <div style={{ "--tint": color } as CSSProperties}>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter skills by project">
        <button type="button" className="btn btn-sm" aria-pressed={pick === null} onClick={() => setPick(null)}>All</button>
        {projects.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={pick === p.id}
            onClick={() => setPick(pick === p.id ? null : p.id)}
            className="btn btn-sm"
            style={pick === p.id ? { background: TINTS[i], borderColor: TINTS[i], color: "#0e1024" } : undefined}
          >
            <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: pick === p.id ? "#0e1024" : TINTS[i] }} />
            {p.title}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {skillGroups.map((g) => (
          <div key={g.id} className="glass p-5 md:p-6">
            <h3 className="heading mb-4 min-w-0 break-words text-2xl">{g.name}</h3>
            <ul className="flex flex-wrap gap-2">
              {g.skills.map((s) => {
                const on = pick !== null && s.used.includes(pick);
                const off = pick !== null && !on;
                return (
                  <li
                    key={s.name}
                    className="flex max-w-full items-center gap-2 break-words rounded-full border px-3 py-1.5 text-sm transition-all duration-300"
                    style={{
                      borderColor: on ? color : "rgba(255,244,230,0.15)",
                      background: on ? `color-mix(in srgb, ${color} 22%, transparent)` : "rgba(255,244,230,0.04)",
                      opacity: off ? 0.35 : 1,
                      transform: on ? "scale(1.04)" : undefined,
                    }}
                  >
                    {s.name}
                    {s.used.length > 0 && (
                      <span aria-hidden="true" className="flex gap-0.5">
                        {s.used.map((id) => (
                          <span key={id} className="h-1.5 w-1.5 rounded-full" style={{ background: TINTS[projects.findIndex((p) => p.id === id)] }} />
                        ))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-5 min-h-[1.5em] text-paper/85" aria-live="polite">
        {index >= 0 ? (
          <>
            Skills used in {projects[index].title}.{" "}
            <Link href={`/projects#${projects[index].id}`} className="link">Open the writeup →</Link>
          </>
        ) : (
          "Each dot marks a project that uses that skill. Pick a project to highlight its skills."
        )}
      </p>
    </div>
  );
}
