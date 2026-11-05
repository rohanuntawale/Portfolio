"use client";

import { motion } from "framer-motion";
import NoteShell from "@/components/notes/NoteShell";
import { profile } from "@/data/profile";
import { trophies, siteAchievements } from "@/data/achievements";
import { useGame } from "@/lib/game-context";
import { useVisit } from "@/lib/hooks";

export default function ContactPage() {
  useVisit("contact");
  const { unlocked } = useGame();

  return (
    <NoteShell
      slug="contact"
      title="Open a connection"
      subtitle="Open to AI/ML internships now, full-time roles from 2027 — and interesting collaborations any time."
      currentId="contact"
      hue="mint"
    >
      <div className="space-y-3 mb-16">
        <motion.a
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          href={`mailto:${profile.email}`}
          className="flex items-center justify-between border border-node-mint/50 bg-node-mint/5 px-5 py-4 hover:bg-node-mint hover:text-ink transition-colors group"
        >
          <span className="font-display text-lg">Email me</span>
          <span className="font-data text-xs text-dim group-hover:text-ink/70">
            {profile.email}
          </span>
        </motion.a>
        <motion.a
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between border border-hairline px-5 py-4 hover:border-node-mint transition-colors"
        >
          <span className="font-display text-lg">GitHub</span>
          <span className="font-data text-xs text-dim">
            github.com/rohanuntawale ↗
          </span>
        </motion.a>
        <motion.a
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between border border-hairline px-5 py-4 hover:border-node-mint transition-colors"
        >
          <span className="font-display text-lg">LinkedIn</span>
          <span className="font-data text-xs text-dim">
            linkedin.com/in/rohan-untawale ↗
          </span>
        </motion.a>
        <motion.a
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          href={profile.resumeUrl}
          download
          className="flex items-center justify-between border border-hairline px-5 py-4 hover:border-node-mint transition-colors"
        >
          <span className="font-display text-lg">Resume</span>
          <span className="font-data text-xs text-dim">PDF ↓</span>
        </motion.a>
      </div>

      {/* real-world wins */}
      <section className="mb-16">
        <h2 className="font-display text-2xl mb-6">Off-screen wins</h2>
        <div className="space-y-3">
          {trophies.map((t) => (
            <div
              key={t.title}
              className="flex items-center gap-4 border border-hairline bg-raised/60 px-5 py-4"
            >
              <span
                className={`font-display text-2xl ${
                  t.place === "P1" ? "text-node-amber" : "text-dim"
                }`}
              >
                {t.place}
              </span>
              <div>
                <p className="font-body text-[15px] text-paper/90">
                  {t.title}
                </p>
                <p className="font-data text-[10px] tracking-[0.2em] text-dim">
                  {t.event.toUpperCase()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* exploration achievements */}
      <section>
        <h2 className="font-display text-2xl mb-2">Discoveries</h2>
        <p className="font-data text-[10px] tracking-[0.25em] text-dim mb-6">
          {unlocked.length}/{siteAchievements.length} FOUND WHILE EXPLORING
          THIS BRAIN
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {siteAchievements.map((a) => {
            const isUnlocked = unlocked.includes(a.id);
            return (
              <li
                key={a.id}
                className={`border px-4 py-3.5 transition-colors ${
                  isUnlocked
                    ? "border-node-cyan/50 bg-node-cyan/5"
                    : "border-hairline opacity-45"
                }`}
              >
                <p
                  className={`font-data text-[12px] tracking-[0.1em] ${
                    isUnlocked ? "text-node-cyan" : "text-dim"
                  }`}
                >
                  {isUnlocked ? "◉ " : "○ "}
                  {a.name}
                </p>
                <p className="font-body text-[13px] text-dim mt-1">
                  {a.description}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="mt-16 pt-6 border-t border-hairline font-data text-[9px] tracking-[0.15em] text-dim/70">
        © {new Date().getFullYear()} {profile.name.toUpperCase()} · BUILT WITH
        NEXT.JS · DEPLOYED ON VERCEL
      </footer>
    </NoteShell>
  );
}
