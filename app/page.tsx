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

const SECTIONS = [
  ["/about", "about"],
  ["/projects", "projects"],
  ["/journey", "journey"],
  ["/contact", "contact"],
];

export default function Landing() {
  const { openAsk } = useAsk();

  return (
    <main className="relative flex h-dvh flex-col gap-2 overflow-hidden p-3 md:gap-3 md:p-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,min(32vw,460px))] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-x-6 lg:gap-y-3 lg:p-6 xl:p-8">
      {/* layer 0 — subtle center vignette for graph readability over space bg */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background:
            "radial-gradient(80% 70% at 50% 45%, transparent 40%, rgba(5,6,10,0.7) 100%)",
        }}
      />

      {/* identity — its own quiet plate, top left */}
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 shrink-0 self-start pointer-events-none lg:col-start-1 lg:row-start-1 lg:justify-self-start"
      >
        <div className="backdrop-blur-md bg-ink/50 border border-hairline/60 rounded-2xl px-4 py-2.5 md:px-6 md:py-4 lg:px-7 lg:py-4">
          <h1 className="font-display italic text-xl md:text-3xl lg:text-[2.3rem] leading-tight text-paper">
            Rohan Untawale
          </h1>
          <p className="font-data text-[9px] md:text-[11px] tracking-[0.22em] md:tracking-[0.3em] text-dim mt-1 md:mt-1.5">
            {profile.role.toUpperCase()} · {profile.base.toUpperCase()}
          </p>
          <p className="font-body italic text-dim mt-2 max-w-md text-[14px] leading-relaxed hidden lg:[@media(min-height:800px)]:block">
            A second brain, laid open — every node is a piece of my work. Pull
            them around. Follow the threads.
          </p>
        </div>
      </motion.header>

      {/* nav + ask — top right on desktop, a row under the name on mobile */}
      <motion.nav
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-x-1.5 gap-y-1.5 font-data text-[10.5px] min-[380px]:text-[11px] md:justify-start md:gap-x-5 md:text-[12px] lg:col-start-2 lg:row-start-1 lg:justify-end lg:gap-x-4 lg:self-start lg:justify-self-end"
        aria-label="Sections"
      >
        {SECTIONS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="py-1 text-dim hover:text-node-cyan transition-colors lg:py-0"
          >
            {label}
          </Link>
        ))}
        <button
          onClick={() => openAsk()}
          aria-label="Ask my brain"
          className="text-node-cyan border border-node-cyan/50 hover:bg-node-cyan/10 px-2 py-1.5 transition-colors md:ml-auto lg:ml-0 lg:px-3.5 lg:py-2"
        >
          ✦ ask my brain
        </button>
      </motion.nav>

      {/* interactive constellation, in its own region */}
      <div className="relative z-[2] min-h-0 flex-1 lg:col-start-1 lg:row-start-2" data-testid="graph-region">
        <BrainGraph />
      </div>

      {/* VanniKawachh drone showcase */}
      <Drone3D className="z-10 h-[clamp(176px,26dvh,250px)] w-full shrink-0 lg:col-start-2 lg:row-start-2 lg:h-full lg:min-h-0" />

      {/* legend and hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="relative z-20 flex shrink-0 flex-col items-center gap-1 pointer-events-none lg:col-start-1 lg:row-start-3 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-6 lg:gap-y-2"
      >
        <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 md:gap-x-5">
          {LEGEND.map((l) => (
            <li key={l.label} className="flex items-center gap-1.5 md:gap-2">
              <span className={`w-2 h-2 rounded-full ${l.hue}`} />
              <span className="font-data text-[9px] md:text-[10px] tracking-[0.15em] md:tracking-[0.2em] text-dim">
                {l.label.toUpperCase()}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-center font-data text-[8px] md:text-[10px] tracking-[0.2em] md:tracking-[0.3em] text-dim pulse-soft">
          DRAG TO REARRANGE · TAP OR CLICK A NODE TO OPEN
        </p>
      </motion.div>

      {/* recruiter shortcut */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 shrink-0 self-center lg:col-start-2 lg:row-start-3 lg:self-center lg:justify-self-end"
      >
        <Link
          href="/facts"
          className="font-data text-[10px] md:text-[11px] tracking-[0.2em] text-dim hover:text-node-mint transition-colors border border-hairline hover:border-node-mint/50 px-3 py-1.5 md:px-4 md:py-2.5 inline-block bg-ink/60 backdrop-blur-sm"
        >
          IN A HURRY? JUST THE FACTS →
        </Link>
      </motion.div>
    </main>
  );
}
