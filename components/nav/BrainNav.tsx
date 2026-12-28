"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAsk } from "@/lib/ask-context";
import { pages } from "@/data/graph";

export default function BrainNav() {
  const pathname = usePathname();
  const { openAsk } = useAsk();
  const current = pages.findIndex((p) => p.href === pathname);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-hairline bg-ink">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3 md:h-14 md:flex-nowrap md:py-0">
        <Link href="/" className="flex items-center gap-2">
          <span aria-hidden="true" className="sector">44</span>
          <span className="heading text-xl">Rohan Untawale</span>
        </Link>
        <nav aria-label="Sections" className="order-last -mx-2 flex w-full gap-1 overflow-x-auto text-sm md:order-none md:mx-0 md:w-auto">
          {pages.map((l, i) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-baseline gap-1.5 whitespace-nowrap px-2 py-1 ${active ? "bg-paper text-ink" : "text-dim hover:text-paper"}`}
              >
                <span aria-hidden="true" className={`hidden font-data text-[10px] lg:inline ${active ? "text-ink/70" : "text-dim/70"}`}>S{i + 1}</span>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <button onClick={() => openAsk()} className="btn btn-sm ml-auto" aria-label="Search or ask">
          Search <kbd className="hidden font-data text-xs text-dim sm:inline">Ctrl K</kbd>
        </button>
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 -bottom-px flex h-0.5 gap-0.5">
        {pages.map((l, i) => (
          <span key={l.href} className={`flex-1 ${i < current ? "bg-paper/50" : i === current ? "bg-timing" : "bg-transparent"}`} />
        ))}
      </div>
    </header>
  );
}
