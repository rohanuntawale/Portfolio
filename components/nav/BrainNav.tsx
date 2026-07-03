"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGame, ALL_PAGES } from "@/lib/game-context";
import { useAsk } from "@/lib/ask-context";

const LINKS = [
  { href: "/about", label: "about" },
  { href: "/projects", label: "projects" },
  { href: "/journey", label: "journey" },
  { href: "/contact", label: "contact" },
  { href: "/facts", label: "facts" },
];

export default function BrainNav() {
  const pathname = usePathname();
  const { visited } = useGame();
  const { openAsk } = useAsk();
  const explored = ALL_PAGES.filter((p) => visited.includes(p)).length;

  return (
    <div className="fixed top-0 inset-x-0 z-50 border-b border-hairline bg-ink/80 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-5 h-14 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          aria-label="Back to the graph"
        >
          <span className="w-2 h-2 rounded-full bg-node-mint glow-mint group-hover:scale-125 transition-transform" />
          <span className="font-data text-xs tracking-[0.15em] text-paper">
            rohan<span className="text-dim">.brain</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto font-data text-[12px]">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`px-2.5 py-1.5 whitespace-nowrap transition-colors ${
                  active ? "text-node-cyan" : "text-dim hover:text-paper"
                }`}
              >
                {active ? "[" : ""}
                {l.label}
                {active ? "]" : ""}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => openAsk()}
            className="font-data text-[12px] text-node-cyan border border-node-cyan/40 hover:bg-node-cyan/10 px-3 py-1.5 whitespace-nowrap transition-colors"
            aria-label="Ask my brain"
          >
            ✦ ask
          </button>
          <span
            className="hidden md:block font-data text-[10px] text-dim tracking-[0.15em]"
            title="Sections explored"
          >
            {explored}/{ALL_PAGES.length} explored
          </span>
        </div>
      </div>
    </div>
  );
}
