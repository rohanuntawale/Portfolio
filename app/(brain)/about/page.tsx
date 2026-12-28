"use client";

import { motion } from "framer-motion";
import NoteShell from "@/components/notes/NoteShell";
import Frontmatter from "@/components/notes/Frontmatter";
import WikiLink from "@/components/notes/WikiLink";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import { useVisit } from "@/lib/hooks";

const HUE_DOT: Record<string, string> = {
  cyan: "bg-node-cyan glow-cyan",
  violet: "bg-node-violet glow-violet",
  amber: "bg-node-amber glow-amber",
  mint: "bg-node-mint glow-mint",
};

const HUE_BAR: Record<string, string> = {
  cyan: "bg-node-cyan",
  violet: "bg-node-violet",
  amber: "bg-node-amber",
  mint: "bg-node-mint",
};

export default function AboutPage() {
  useVisit("about");

  return (
    <NoteShell
      slug="about"
      title="The root note"
      subtitle="Who is writing all of this, and why."
      currentId="about"
      hue="amber"
    >
      <Frontmatter
        entries={[
          ["name", profile.name],
          ["role", profile.role],
          ["base", `${profile.base}, ${profile.nationality}`],
          ["college", "G H Raisoni College of Engineering"],
          ["degree", "B.Tech CSE · 2023–2027 · CGPA 7.19"],
          ["currently", profile.status],
          ["languages", profile.languages.join(", ")],
        ]}
      />

      <div className="font-body text-[17px] leading-[1.8] space-y-6 text-paper/90">
        <p>
          I&apos;m a Computer Science undergraduate who builds intelligent
          systems — the kind that see, decide and act. My work lives where{" "}
          <WikiLink href="/about#skills">machine learning</WikiLink> meets
          real-world mess: an agent that plans routes through moving traffic in{" "}
          <WikiLink href="/projects#autopilot">autopilot sim</WikiLink>, a
          camera that becomes a game controller in{" "}
          <WikiLink href="/projects#gesture">gesture control</WikiLink>, a
          drone dispatched by a call for help in{" "}
          <WikiLink href="/projects#vannikawachh">vannikawachh</WikiLink>.
        </p>
        <p>
          The note you&apos;re inside right now is named after my favorite
          project — <WikiLink href="/projects#secondbrain">secondbrain</WikiLink>,
          a RAG + MCP assistant that reads a vault of Markdown notes and acts
          on them. This whole portfolio is built in its image: notes,
          wiki-links, and a graph holding it together.
        </p>
        <p>
          Since March 2026 I&apos;ve been an AI Engineering Intern at GIGZS —
          validating data, training and testing models, debugging AI systems
          and chasing performance. The rest of the story is in{" "}
          <WikiLink href="/journey">journey</WikiLink>. Away from the keyboard:
          a college basketball title, a football final, three languages.
        </p>
      </div>

      {/* skills */}
      <section id="skills" className="mt-16 scroll-mt-20">
        <h2 className="font-display text-2xl md:text-3xl mb-8">
          Skills, mapped
        </h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {skillGroups.map((g, gi) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: gi * 0.07 }}
              className="border border-hairline bg-raised/60 p-5 md:p-6"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <span className={`w-2 h-2 rounded-full ${HUE_DOT[g.hue]}`} />
                <h3 className="font-data text-[11px] tracking-[0.2em] text-paper">
                  {g.name.toUpperCase()}
                </h3>
              </div>
              <ul className="space-y-3.5">
                {g.skills.map((s, si) => (
                  <li key={s.name}>
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="font-body text-sm text-paper/90">
                        {s.name}
                      </span>
                      <span className="font-data text-[10px] text-dim">
                        {s.level}
                      </span>
                    </div>
                    <div className="h-px bg-hairline relative overflow-visible">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: s.level / 100 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.8,
                          delay: si * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`absolute inset-y-0 left-0 w-full h-[3px] -top-[1px] origin-left ${HUE_BAR[g.hue]} opacity-80`}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
        <p className="mt-4 font-data text-[10px] tracking-[0.15em] text-dim text-right">
          * self-assessed — happy to be tested on any of it
        </p>
      </section>

      <div className="flex flex-wrap gap-3 mt-12">
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="font-data text-xs tracking-[0.15em] border border-hairline px-5 py-3 hover:border-node-cyan hover:text-node-cyan transition-colors"
        >
          GITHUB ↗
        </a>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="font-data text-xs tracking-[0.15em] border border-hairline px-5 py-3 hover:border-node-cyan hover:text-node-cyan transition-colors"
        >
          LINKEDIN ↗
        </a>
        <a
          href={profile.resumeUrl}
          download
          className="font-data text-xs tracking-[0.15em] border border-hairline px-5 py-3 hover:border-node-cyan hover:text-node-cyan transition-colors"
        >
          RESUME PDF ↓
        </a>
      </div>

    </NoteShell>
  );
}
