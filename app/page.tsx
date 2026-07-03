"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import BrainGraph from "@/components/graph/BrainGraph";
import AuroraBackground from "@/components/graph/AuroraBackground";
import { useAsk } from "@/lib/ask-context";
import { profile } from "@/data/profile";

const LEGEND = [
  { hue: "bg-node-cyan glow-cyan", label: "projects" },
  { hue: "bg-node-violet glow-violet", label: "skills" },
  { hue: "bg-node-amber glow-amber", label: "story" },
  { hue: "bg-node-mint glow-mint", label: "contact" },
];

export default function Landing() {
  const { openAsk } = useAsk();
  return (
    <main className="relative h-dvh overflow-hidden">
      {/* layer 0 — liquid aurora */}
      <AuroraBackground />

      {/* layer 1 — vignette for depth */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(85% 75% at 50% 45%, transparent 48%, rgba(10,14,22,0.8) 100%)",
        }}
      />

      {/* layer 2 — interactive constellation */}
      <div className="absolute inset-0 z-[2]">
        <BrainGraph />
      </div>

      {/* identity — top left */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute top-0 left-0 z-20 p-6 md:p-10 pointer-events-none"
      >
        <h1 className="font-display italic text-3xl md:text-[2.6rem] leading-tight text-paper">
          Rohan Untawale
        </h1>
        <p className="font-data text-[11px] tracking-[0.3em] text-dim mt-2">
          {profile.role.toUpperCase()} · {profile.base.toUpperCase()}
        </p>
        <p className="font-body italic text-dim mt-4 max-w-xs text-[15px] leading-relaxed hidden md:block">
          A second brain, laid open — every node is a piece of my work. Pull
          them around. Follow the threads.
        </p>
      </motion.header>

      {/* quiet nav — top right */}
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="absolute top-0 right-0 z-20 p-6 md:p-10 flex flex-col items-end gap-1.5 font-data text-[12px]"
        aria-label="Sections"
      >
        {[
          ["/about", "about"],
          ["/projects", "projects"],
          ["/journey", "journey"],
          ["/contact", "contact"],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="text-dim hover:text-node-cyan transition-colors"
          >
            {label}
          </Link>
        ))}
        <button
          onClick={() => openAsk()}
          className="mt-1 text-node-cyan border border-node-cyan/40 hover:bg-node-cyan/10 px-3 py-1.5 transition-colors"
        >
          ✦ ask my brain
        </button>
      </motion.nav>

      {/* legend — bottom left */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="absolute bottom-0 left-0 z-20 p-6 md:p-10 pointer-events-none hidden md:block"
      >
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {LEGEND.map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${l.hue}`} />
              <span className="font-data text-[10px] tracking-[0.2em] text-dim">
                {l.label.toUpperCase()}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* hint — bottom center */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.7 }}
        className="absolute bottom-24 md:bottom-6 inset-x-0 z-20 text-center font-data text-[10px] tracking-[0.3em] text-dim pulse-soft pointer-events-none px-4"
      >
        DRAG TO REARRANGE · CLICK A NODE TO OPEN
      </motion.p>

      {/* recruiter shortcut — bottom right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="absolute bottom-0 inset-x-0 md:inset-x-auto md:right-0 z-20 p-5 md:p-10 text-center md:text-right"
      >
        <Link
          href="/facts"
          className="font-data text-[11px] tracking-[0.2em] text-dim hover:text-node-mint transition-colors border border-hairline hover:border-node-mint/50 px-4 py-2.5 inline-block bg-ink/60 backdrop-blur-sm"
        >
          IN A HURRY? JUST THE FACTS →
        </Link>
      </motion.div>
    </main>
  );
}
