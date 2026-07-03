"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  neighbors,
  getNode,
  readingOrder,
  HUE_HEX,
  type NodeKind,
} from "@/data/graph";
import { useGame } from "@/lib/game-context";

const KIND_LABEL: Record<NodeKind, string> = {
  hub: "home",
  page: "section",
  project: "project",
  skill: "skill",
};

/**
 * "Connected notes" — every neighbor of the current node in the shared graph,
 * rendered as clickable cards, plus a prev/next pager through the reading order.
 * This is what makes each page feel wired into the rest.
 */
export default function Connections({ currentId }: { currentId: string }) {
  const { unlock } = useGame();
  const links = neighbors(currentId);

  const orderIdx = readingOrder.indexOf(currentId);
  const prev = orderIdx > 0 ? getNode(readingOrder[orderIdx - 1]) : undefined;
  const next =
    orderIdx !== -1 && orderIdx < readingOrder.length - 1
      ? getNode(readingOrder[orderIdx + 1])
      : undefined;

  return (
    <section className="mt-16 pt-8 border-t border-hairline">
      <p className="font-data text-[10px] tracking-[0.3em] text-dim mb-5">
        CONNECTED NOTES · {links.length}
      </p>

      <div className="grid sm:grid-cols-2 gap-2.5">
        {links.map((n, i) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: i * 0.03 }}
          >
            <Link
              href={n.href}
              onClick={() => unlock("linker")}
              className="group flex items-center gap-3 border border-hairline hover:border-node-cyan/50 bg-raised/40 px-4 py-3 transition-colors"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: HUE_HEX[n.hue],
                  boxShadow: `0 0 10px ${HUE_HEX[n.hue]}88`,
                }}
              />
              <span className="flex-1 min-w-0">
                <span className="block font-data text-[13px] text-paper group-hover:text-node-cyan transition-colors truncate">
                  {n.label}
                </span>
                <span className="block font-data text-[9px] tracking-[0.2em] text-dim uppercase">
                  {KIND_LABEL[n.kind]}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="font-data text-dim opacity-0 group-hover:opacity-100 transition-opacity"
              >
                →
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      {(prev || next) && (
        <div className="flex items-stretch gap-3 mt-8">
          {prev ? (
            <Link
              href={prev.href}
              className="flex-1 border border-hairline hover:border-node-cyan/50 px-4 py-3 transition-colors group"
            >
              <span className="block font-data text-[9px] tracking-[0.25em] text-dim">
                ← PREV
              </span>
              <span className="block font-data text-sm text-paper group-hover:text-node-cyan transition-colors">
                {prev.label}
              </span>
            </Link>
          ) : (
            <span className="flex-1" />
          )}
          {next ? (
            <Link
              href={next.href}
              className="flex-1 border border-hairline hover:border-node-cyan/50 px-4 py-3 transition-colors text-right group"
            >
              <span className="block font-data text-[9px] tracking-[0.25em] text-dim">
                NEXT →
              </span>
              <span className="block font-data text-sm text-paper group-hover:text-node-cyan transition-colors">
                {next.label}
              </span>
            </Link>
          ) : (
            <span className="flex-1" />
          )}
        </div>
      )}
    </section>
  );
}
