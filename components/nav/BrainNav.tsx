"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAsk } from "@/lib/ask-context";
import { useWorld } from "@/components/stage/WorldProvider";
import { pages } from "@/data/graph";
import { profile } from "@/data/profile";

export default function BrainNav() {
  const pathname = usePathname();
  const { openAsk } = useAsk();
  const { progress } = useWorld();
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const place = () => {
      const p = pill.current;
      const active = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (!p) return;
      if (!active) {
        p.style.opacity = "0";
        return;
      }
      p.style.opacity = "1";
      p.style.width = `${active.offsetWidth}px`;
      p.style.height = `${active.offsetHeight}px`;
      p.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    if (nav.current) ro.observe(nav.current);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/") return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname, progress]);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-30">
      {pathname !== "/" && <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-[linear-gradient(180deg,rgba(14,16,36,0.75),transparent)]" />}
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 md:px-8">
        <Link href="/" aria-label={`${profile.shortName}, home`} className="block h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-signal bg-[linear-gradient(180deg,#2b2a6b,#ff8a5c)] transition-transform duration-300 hover:scale-110">
          <Image src="/portrait/rohan.webp" alt="" width={720} height={858} priority className="h-full w-full object-cover object-[center_18%]" />
        </Link>
        <nav ref={nav} aria-label="Sections" className="relative order-last flex w-full justify-between rounded-full bg-ink/70 p-1 text-[13px] sm:order-none sm:mx-auto sm:w-auto sm:gap-1 sm:px-2 sm:text-sm">
          <span ref={pill} aria-hidden="true" className="nav-pill absolute left-0 top-0 rounded-full bg-paper opacity-0" />
          {pages.map((p) => {
            const active = pathname === p.href;
            return (
              <Link
                key={p.href}
                href={p.href}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap rounded-full px-2 py-1 transition-colors duration-300 sm:px-2.5 ${active ? "font-semibold text-ink" : "text-paper/80 hover:bg-paper/10 hover:text-paper"}`}
              >
                {p.label}
              </Link>
            );
          })}
        </nav>
        <button onClick={() => openAsk()} className="btn btn-sm ml-auto sm:ml-0" aria-label="Search or ask">
          Search <kbd className="hidden font-data text-xs text-dim sm:inline">Ctrl K</kbd>
        </button>
      </div>
      <div ref={progress} aria-hidden="true" style={{ transform: "scaleX(0)" }} className="h-0.5 origin-left bg-signal" />
    </header>
  );
}
