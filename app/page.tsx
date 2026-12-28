"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import BrainGraph from "@/components/graph/BrainGraph";
import Drone3D from "@/components/drone/Drone3D";
import DriverCard from "@/components/portrait/DriverCard";
import StageProvider from "@/components/stage/StageProvider";
import { useAsk } from "@/lib/ask-context";
import { profile } from "@/data/profile";
import { pages } from "@/data/graph";

export default function Landing() {
  const { openAsk } = useAsk();
  const [inspecting, setInspecting] = useState(false);
  const setExpanded = useCallback((v: boolean) => {
    setInspecting(v);
    if (v) window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <StageProvider>
      <main
        className={
          inspecting
            ? "p-2"
            : "mx-auto flex min-h-dvh max-w-[1560px] flex-col gap-5 p-4 md:p-6 lg:grid lg:h-dvh lg:min-h-[760px] lg:grid-cols-[minmax(300px,29%)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:gap-x-7 lg:gap-y-4 lg:p-6"
        }
      >
        <nav
          aria-label="Sections"
          hidden={inspecting}
          className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-hairline pb-2.5 text-sm lg:col-span-2"
        >
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="sector">
              44
            </span>
            <span className="font-data text-[11px] uppercase tracking-wider text-dim sm:hidden">Night race</span>
          </span>
          <div className="order-last -mx-1.5 flex w-full flex-wrap sm:order-none sm:mx-0 sm:w-auto">
            {pages.map((p, i) => (
              <Link key={p.href} href={p.href} className="group flex items-baseline gap-1.5 px-1.5 py-1 text-dim hover:text-paper sm:px-2">
                <span aria-hidden="true" className="hidden font-data text-[10px] text-dim/70 group-hover:text-signal sm:inline">
                  S{i + 1}
                </span>
                {p.label}
              </Link>
            ))}
          </div>
          <button onClick={() => openAsk()} className="btn btn-sm ml-auto" aria-label="Search or ask">
            Search <kbd className="hidden font-data text-xs text-dim sm:inline">Ctrl K</kbd>
          </button>
        </nav>

        <header hidden={inspecting} className="flex flex-col gap-4 lg:col-start-1 lg:row-span-2 lg:row-start-2 lg:min-h-0">
          <DriverCard className="mx-auto aspect-[3/3.9] w-full max-w-[280px] lg:aspect-auto lg:max-w-none lg:min-h-[240px] lg:flex-1" />
          <div className="shrink-0">
            <div aria-hidden="true" className="kerb mb-4 w-24" />
            <h1 className="heading text-[clamp(2.75rem,4.4vw,4.25rem)]">{profile.shortName}</h1>
            <p className="mt-2 font-data text-xs uppercase tracking-wider text-dim">
              {profile.role} · {profile.base}
            </p>
            <p className="mt-3 text-[1.02rem] leading-snug text-paper/90">{profile.headline}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={profile.resumeUrl} download className="btn btn-primary">
                Download resume
              </a>
              <Link href="/contact" className="btn">
                Contact
              </Link>
            </div>
          </div>
        </header>

        <div hidden={inspecting} className="lg:col-start-2 lg:row-start-2 lg:min-h-0" data-testid="graph-region">
          <BrainGraph />
        </div>

        <Drone3D
          expanded={inspecting}
          setExpanded={setExpanded}
          className="w-full shrink-0 lg:col-start-2 lg:row-start-3 lg:h-[clamp(250px,34vh,320px)]"
        />
      </main>
    </StageProvider>
  );
}
