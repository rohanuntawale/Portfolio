"use client";

import { motion } from "framer-motion";
import PageBackground from "@/components/bg/PageBackground";
import MiniMap from "@/components/notes/MiniMap";
import Connections from "@/components/notes/Connections";
import type { Hue } from "@/data/graph";

interface Props {
  slug: string;
  title: string;
  subtitle?: string;
  /** Graph node id for this page — drives the mini-map + connections. */
  currentId: string;
  hue?: Hue;
  /** Optional themed loop; see PageBackground for the drop-in convention. */
  video?: string;
  wide?: boolean;
  children: React.ReactNode;
}

/** Shared shell for note pages: neural backdrop, mini-map, title, content, connections. */
export default function NoteShell({
  slug,
  title,
  subtitle,
  currentId,
  hue = "cyan",
  video,
  wide = false,
  children,
}: Props) {
  return (
    <>
      <PageBackground hue={hue} video={video} />
      <MiniMap currentId={currentId} />

      <main
        className={`relative z-10 mx-auto ${wide ? "max-w-4xl" : "max-w-3xl"} px-5 pt-24 pb-20`}
      >
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-10"
        >
          <p className="font-data text-[11px] tracking-[0.2em] text-dim mb-4">
            brain <span className="text-hairline">/</span>{" "}
            <span className="text-node-cyan">{slug}</span>
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-medium leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="font-body italic text-dim mt-3 text-lg">{subtitle}</p>
          )}
        </motion.header>

        {children}

        <Connections currentId={currentId} />
      </main>
    </>
  );
}
