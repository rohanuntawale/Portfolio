"use client";

import Link from "next/link";
import BrainGraph from "@/components/graph/BrainGraph";
import Drone3D from "@/components/drone/Drone3D";
import { useAsk } from "@/lib/ask-context";
import { profile } from "@/data/profile";
import { pages } from "@/data/graph";

export default function Landing() {
  const { openAsk } = useAsk();

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1500px] flex-col gap-6 p-4 md:p-6 lg:grid lg:h-dvh lg:min-h-[700px] lg:grid-cols-[minmax(0,1fr)_minmax(380px,42%)] lg:grid-rows-[auto_auto_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-5 lg:p-7">
      <nav aria-label="Sections" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-hairline pb-3 text-sm lg:col-span-2">
        <span aria-hidden="true" className="h-3 w-3 bg-signal" />
        {pages.map((p) => (
          <Link key={p.href} href={p.href} className="text-dim hover:text-paper">
            {p.label}
          </Link>
        ))}
        <button onClick={() => openAsk()} className="btn btn-sm ml-auto" aria-label="Search or ask">
          Search <kbd className="hidden font-data text-xs text-dim sm:inline">Ctrl K</kbd>
        </button>
      </nav>

      <header className="lg:col-start-1 lg:row-start-2">
        <p className="mb-3 text-sm text-dim">
          {profile.role} · {profile.base}
        </p>
        <h1 className="heading text-[clamp(2.75rem,5.5vw,4.75rem)]">{profile.shortName}</h1>
        <p className="mt-4 max-w-xl text-lg leading-snug text-paper/85">{profile.headline}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={profile.resumeUrl} download className="btn btn-primary">
            Download resume
          </a>
          <Link href="/contact" className="btn">
            Contact
          </Link>
        </div>
      </header>

      <Drone3D className="w-full shrink-0 lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:h-full lg:min-h-0" />

      <div className="lg:col-start-1 lg:row-start-3 lg:min-h-0" data-testid="graph-region">
        <BrainGraph />
      </div>
    </main>
  );
}
