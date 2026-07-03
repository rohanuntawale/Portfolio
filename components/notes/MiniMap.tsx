"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { getNode, neighbors, HUE_HEX } from "@/data/graph";
import { useGame } from "@/lib/game-context";

/**
 * A small "you are here" view of the graph: the current note in the middle,
 * its direct connections around it, each one clickable. Keeps every page
 * tied back to the constellation.
 */
export default function MiniMap({ currentId }: { currentId: string }) {
  const router = useRouter();
  const { unlock } = useGame();
  const center = getNode(currentId);
  const near = neighbors(currentId).slice(0, 7);
  if (!center) return null;

  const S = 168;
  const c = S / 2;
  const ring = 60;

  const go = (href: string) => {
    unlock("wanderer");
    router.push(href);
  };

  return (
    <aside className="hidden lg:block fixed bottom-6 right-6 z-40">
      <div className="border border-hairline bg-ink/70 backdrop-blur-md p-3">
        <p className="font-data text-[9px] tracking-[0.25em] text-dim mb-1.5 px-1">
          LOCAL MAP
        </p>
        <svg
          width={S}
          height={S}
          viewBox={`0 0 ${S} ${S}`}
          role="img"
          aria-label={`Connections from ${center.label}`}
        >
          {near.map((n, i) => {
            const ang = (i / near.length) * Math.PI * 2 - Math.PI / 2;
            const x = c + Math.cos(ang) * ring;
            const y = c + Math.sin(ang) * ring;
            return (
              <line
                key={`l-${n.id}`}
                x1={c}
                y1={c}
                x2={x}
                y2={y}
                stroke="rgba(233,228,216,0.18)"
                strokeWidth={1}
              />
            );
          })}
          {near.map((n, i) => {
            const ang = (i / near.length) * Math.PI * 2 - Math.PI / 2;
            const x = c + Math.cos(ang) * ring;
            const y = c + Math.sin(ang) * ring;
            return (
              <g
                key={n.id}
                onClick={() => go(n.href)}
                className="cursor-pointer"
                role="link"
                aria-label={n.label}
              >
                <circle cx={x} cy={y} r={7} fill={HUE_HEX[n.hue]} opacity={0.9} />
                <circle cx={x} cy={y} r={12} fill="transparent" />
              </g>
            );
          })}
          {/* current node */}
          <circle cx={c} cy={c} r={9} fill={HUE_HEX[center.hue]} />
          <circle
            cx={c}
            cy={c}
            r={13}
            fill="none"
            stroke={HUE_HEX[center.hue]}
            strokeWidth={1}
            opacity={0.6}
          />
        </svg>
        <Link
          href="/"
          className="block text-center font-data text-[9px] tracking-[0.2em] text-dim hover:text-node-cyan transition-colors mt-1"
        >
          FULL GRAPH ↗
        </Link>
      </div>
    </aside>
  );
}
