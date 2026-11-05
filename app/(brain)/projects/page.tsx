"use client";

import { motion } from "framer-motion";
import NoteShell from "@/components/notes/NoteShell";
import WikiLink from "@/components/notes/WikiLink";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { useVisit } from "@/lib/hooks";

export default function ProjectsPage() {
  useVisit("projects");

  return (
    <NoteShell
      slug="projects"
      title="Experiments & builds"
      subtitle="Four notes from the lab — each one shipped, each one taught me something."
      currentId="projects"
      hue="cyan"
      wide
    >
      <div className="space-y-10">
        {projects.map((p, i) => (
          <motion.article
            key={p.id}
            id={p.id}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="scroll-mt-24 border border-hairline bg-raised/50 hover:border-node-cyan/40 transition-colors"
          >
            <div className="p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4 mb-1">
                <h2 className="font-display text-2xl md:text-[2rem] leading-tight">
                  {p.title}
                </h2>
                <span className="font-data text-[11px] text-dim shrink-0">
                  {p.index}
                </span>
              </div>
              <p className="font-data text-[10px] tracking-[0.25em] text-node-cyan mb-5">
                {p.category.toUpperCase()}
              </p>
              <p className="font-body italic text-lg text-paper/85 mb-5">
                “{p.tagline}”
              </p>

              <div className="grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8">
                <div className="font-body text-[15px] leading-[1.75] text-dim space-y-4">
                  {p.description.map((para, pi) => (
                    <p key={pi}>{para}</p>
                  ))}
                </div>

                <div className="md:border-l md:border-hairline md:pl-8">
                  <p className="font-data text-[10px] tracking-[0.3em] text-dim mb-3">
                    HIGHLIGHTS
                  </p>
                  <ul className="space-y-2 mb-6">
                    {p.highlights.map((h) => (
                      <li
                        key={h}
                        className="font-body text-[13.5px] text-paper/85 flex gap-2.5 leading-snug"
                      >
                        <span className="text-node-cyan shrink-0 mt-0.5">
                          ◆
                        </span>
                        {h}
                      </li>
                    ))}
                  </ul>

                  <p className="font-data text-[10px] tracking-[0.3em] text-dim mb-2">
                    STACK
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {p.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-data text-[11px] px-2 py-1 border border-hairline text-dim"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <p className="font-data text-[10px] tracking-[0.3em] text-dim mb-2">
                    LINKED TO
                  </p>
                  <p className="mb-6 space-x-4">
                    {p.linkedTo.map((l) => (
                      <WikiLink key={l} href="/about#skills">
                        {l.toLowerCase()}
                      </WikiLink>
                    ))}
                  </p>

                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block font-data text-xs tracking-[0.15em] border border-node-cyan/50 text-node-cyan px-5 py-3 hover:bg-node-cyan hover:text-ink transition-colors"
                  >
                    GITHUB ↗
                  </a>
                </div>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <p className="mt-10 font-body text-dim text-center">
        More in the workshop —{" "}
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="wikilink"
        >
          github.com/rohanuntawale
        </a>
      </p>

    </NoteShell>
  );
}
