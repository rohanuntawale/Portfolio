"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import BrainGraph from "@/components/graph/BrainGraph";
import Drone3D from "@/components/drone/Drone3D";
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
      {/* layer 0 — subtle center vignette for graph readability over space bg */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(80% 70% at 50% 45%, transparent 40%, rgba(5,6,10,0.7) 100%)",
        }}
      />

      {/* layer 1 — interactive constellation */}
      <div className="absolute inset-0 z-[2]">
        <BrainGraph />
      </div>

      {/* layer 1.5 — interactive 3D drone (bottom right) */}
      <div className="absolute bottom-8 right-4 md:bottom-14 md:right-10 z-[10] w-[300px] md:w-[360px] h-[260px] md:h-[300px]">
        <Drone3D />
      </div>

      {/* identity — its own quiet plate, top left */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 z-20 p-6 md:p-10 pointer-events-none"
      >
        <div
          className="backdrop-blur-md bg-ink/50 border border-hairline/60 rounded-2xl px-6 py-5 md:px-8 md:py-6"
          aria-hidden="true"
        >
          <h1 className="font-display italic text-2xl md:text-[2.6rem] leading-tight text-paper">
            Rohan Untawale
          </h1>
          <p className="font-data text-[11px] tracking-[0.3em] text-dim mt-2">
            {profile.role.toUpperCase()} · {profile.base.toUpperCase()}
          </p>
          <p className="font-body italic text-dim mt-4 max-w-xs text-[15px] leading-relaxed hidden md:block">
            A second brain, laid open — every node is a piece of my work. Pull
            them around. Follow the threads.
          </p>
        </div>
      </motion.header>

      {/* nav + ask — top right, ask given real presence */}
      <motion.nav
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 right-0 z-20 p-6 md:p-10 flex flex-col items-end gap-2 font-data text-[12px]"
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
          aria-label="Ask my brain"
          className="mt-1 text-node-cyan border border-node-cyan/50 hover:bg-node-cyan/10 px-4 py-2 transition-colors"
        >
          ✦ ask my brain
        </button>
      </motion.nav>

      {/* recruiter shortcut — bottom right, persistent on mobile too */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="absolute bottom-0 inset-x-0 z-20 p-5 md:p-10 text-center md:text-right"
      >
        <Link
          href="/facts"
          className="font-data text-[11px] tracking-[0.2em] text-dim hover:text-node-mint transition-colors border border-hairline hover:border-node-mint/50 px-4 py-2.5 inline-block bg-ink/60 backdrop-blur-sm"
        >
          IN A HURRY? JUST THE FACTS →
        </Link>
      </motion.div>

      {/* legend — bottom left, mobile-visible as a small orientation cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="absolute bottom-0 left-0 z-20 p-5 md:p-10 pointer-events-none"
      >
        <ul className="flex flex-wrap gap-x-4 gap-y-2 md:gap-x-5">
          {LEGEND.map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${l.hue}`} />
              <span className="font-data text-[10px] tracking-[0.2em] text-dim md:block">
                {l.label.toUpperCase()}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* hint — bottom center, persistent and clearer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.65 }}
        className="absolute bottom-20 md:bottom-6 inset-x-0 z-20 text-center font-data text-[10px] tracking-[0.3em] text-dim pulse-soft pointer-events-none px-4"
      >
        DRAG TO REARRANGE · TAP OR CLICK A NODE TO OPEN
      </motion.p>
    </main>
  );
}
