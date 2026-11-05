"use client";

import { motion } from "framer-motion";
import NoteShell from "@/components/notes/NoteShell";
import WikiLink from "@/components/notes/WikiLink";
import { seasons } from "@/data/experience";
import { useVisit } from "@/lib/hooks";

const KIND_LABEL: Record<string, string> = {
  internship: "INTERNSHIP",
  education: "EDUCATION",
  school: "SCHOOL",
};

export default function JourneyPage() {
  useVisit("journey");

  return (
    <NoteShell
      slug="journey"
      title="The journey so far"
      subtitle="Experience and education, newest first."
      currentId="journey"
      hue="amber"
    >
      <p className="font-body text-[16px] leading-[1.8] text-paper/85 mb-10">
        The short version lives in{" "}
        <WikiLink href="/about">about</WikiLink>; this is the timeline behind
        it — from an AI engineering seat today, back through the degree that got
        me here. When you&apos;re done, the door out is{" "}
        <WikiLink href="/contact">contact</WikiLink>.
      </p>
      <ol className="relative border-l border-hairline ml-1 space-y-12">
        {seasons.map((s, i) => (
          <motion.li
            key={s.id}
            initial={{ opacity: 0, x: -14 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="pl-8 relative"
          >
            <span
              className={`absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full ${
                s.current
                  ? "bg-node-amber glow-amber"
                  : "bg-raised border border-hairline"
              }`}
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 mb-2">
              <span className="font-data text-[11px] tracking-[0.2em] text-node-amber">
                {s.period}
              </span>
              <span className="font-data text-[9px] tracking-[0.25em] text-dim border border-hairline px-1.5 py-0.5">
                {KIND_LABEL[s.kind]}
              </span>
              {s.result && (
                <span
                  className={`font-data text-[9px] tracking-[0.2em] px-1.5 py-0.5 ${
                    s.current
                      ? "bg-node-amber text-ink"
                      : "border border-hairline text-dim"
                  }`}
                >
                  {s.result}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl md:text-2xl">{s.title}</h2>
            <p className="font-body italic text-dim mb-3">{s.org}</p>
            {s.details.length > 0 && (
              <ul className="space-y-2">
                {s.details.map((d) => (
                  <li
                    key={d}
                    className="font-body text-[14.5px] text-dim flex gap-2.5 leading-relaxed"
                  >
                    <span className="text-node-amber shrink-0">—</span>
                    {d}
                  </li>
                ))}
              </ul>
            )}
          </motion.li>
        ))}
      </ol>

    </NoteShell>
  );
}
