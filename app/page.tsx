"use client";

import Link from "next/link";
import Image from "next/image";
import BrainGraph from "@/components/graph/BrainGraph";
import Drone3D from "@/components/drone/Drone3D";
import WorldProvider, { useWorld } from "@/components/stage/WorldProvider";
import { useAsk } from "@/lib/ask-context";
import { profile } from "@/data/profile";
import { pages } from "@/data/graph";
import { projects } from "@/data/projects";

const TINTS = ["#ff7a59", "#5ee0c8", "#ffc857", "#b48cff", "#6fb7ff"];

function Nav() {
  const { openAsk } = useAsk();
  const { progress } = useWorld();
  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 md:px-8">
        <Link href="/" aria-label={`${profile.shortName}, home`} className="block h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-signal bg-[linear-gradient(180deg,#2b2a6b,#ff8a5c)]">
          <Image src="/portrait/rohan-face.webp" alt="" width={160} height={160} priority className="h-full w-full object-cover" />
        </Link>
        <nav aria-label="Sections" className="order-last flex w-full justify-between rounded-full bg-ink/70 p-1 text-[13px] sm:order-none sm:mx-auto sm:w-auto sm:gap-1 sm:px-2 sm:text-sm">
          {pages.map((p) => (
            <Link key={p.href} href={p.href} className="whitespace-nowrap rounded-full px-2 py-1 sm:px-2.5 text-paper/80 hover:bg-paper/10 hover:text-paper">
              {p.label}
            </Link>
          ))}
        </nav>
        <button onClick={() => openAsk()} className="btn btn-sm ml-auto sm:ml-0" aria-label="Search or ask">
          Search <kbd className="hidden font-data text-xs text-dim sm:inline">Ctrl K</kbd>
        </button>
      </div>
      <div ref={progress} aria-hidden="true" style={{ transform: "scaleX(0)" }} className="h-0.5 origin-left bg-signal" />
    </header>
  );
}

function Hero() {
  const { quality } = useWorld();
  return (
    <section data-stop className="relative flex min-h-dvh flex-col justify-end px-5 pb-12 pt-28 wide:justify-center wide:px-12 wide:pb-0">
      {quality === "none" && (
        <div className="relative z-10 mx-auto mb-6 w-44 overflow-hidden rounded-full border-4 border-signal bg-raised pt-4 wide:absolute wide:right-[12%] wide:top-1/2 wide:w-80 wide:-translate-y-1/2">
          <Image src="/portrait/rohan.webp" alt={`Portrait of ${profile.shortName}`} width={720} height={858} priority className="w-full" />
        </div>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,transparent,rgba(14,16,36,0.8)_8%,rgba(14,16,36,0.7)_35%,transparent_62%)] wide:bg-[linear-gradient(90deg,rgba(14,16,36,0.6),transparent_55%)] wide:[mask-image:linear-gradient(0deg,transparent,black_20%)]" />
      <div className="shadow-text relative max-w-xl">
        <p className="eyebrow text-paper/90">{profile.role} · {profile.base}</p>
        <h1 className="heading mt-4 text-[clamp(3.4rem,7.5vw,7rem)]">
          Rohan
          <br />
          Untawale
        </h1>
        <p className="mt-6 max-w-md text-lg leading-snug text-paper/95">{profile.headline}</p>
        <div className="mt-7 flex flex-wrap gap-2">
          <a href={profile.resumeUrl} download className="btn btn-primary">Download resume</a>
          <Link href="/contact" className="btn">Contact</Link>
        </div>
      </div>
      <a href="#island-vannikawachh" className="eyebrow shadow-text absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-paper/80 hover:text-paper wide:block">
        Scroll to explore ↓
      </a>
    </section>
  );
}

function Islands() {
  const flat = useWorld().quality === "none";
  return projects.map((p, i) => {
    const left = i % 2 === 0;
    return (
      <section key={p.id} id={`island-${p.id}`} data-stop aria-labelledby={`t-${p.id}`} className={flat ? "relative" : "relative h-[150vh]"}>
        <div className={flat ? "flex justify-center px-4 py-4" : `sticky top-0 flex h-dvh items-end justify-center px-4 pb-6 pt-24 wide:items-center wide:px-12 ${left ? "wide:justify-start" : "wide:justify-end"}`}>
          <article className={`card w-full max-w-md p-6 wide:p-8 ${p.id === "vannikawachh" ? "max-h-[58dvh] overflow-y-auto wide:max-h-[calc(100dvh-7rem)] wide:p-6" : ""}`}>
            <p className="eyebrow" style={{ color: TINTS[i] }}>
              {p.index} / {String(projects.length).padStart(2, "0")} · {p.category}
            </p>
            <h2 id={`t-${p.id}`} className="heading mt-3 text-4xl wide:text-5xl">{p.title}</h2>
            <p className={`mt-4 text-lg leading-snug ${p.id === "vannikawachh" ? "hidden wide:block" : ""}`}>{p.tagline}</p>
            {p.id === "vannikawachh" ? (
              <Drone3D />
            ) : (
              <p className="mt-3 hidden leading-relaxed text-dim wide:block">{p.problem}</p>
            )}
            <ul className={`mt-4 flex flex-wrap gap-1.5 ${p.id === "vannikawachh" ? "hidden" : ""}`} aria-label="Stack">
              {p.stack.slice(0, 5).map((s) => (
                <li key={s} className="rounded-full border border-hairline px-2.5 py-0.5 font-data text-[11px] text-dim">{s}</li>
              ))}
            </ul>
            <div className={`${p.id === "vannikawachh" ? "mt-4" : "mt-6"} flex flex-wrap gap-2`}>
              <Link href={`/projects#${p.id}`} className="btn btn-primary btn-sm">Case study and demo →</Link>
              {p.href && (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="btn btn-sm">Code ↗</a>
              )}
            </div>
          </article>
        </div>
      </section>
    );
  });
}

function Finale() {
  return (
    <section data-stop className="relative flex min-h-dvh flex-col items-center justify-end px-5 pb-16 pt-24 text-center md:pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(14,16,36,0.85),transparent_55%)]" />
      <div className="shadow-text relative">
        <p className="eyebrow text-accent">Next stop</p>
        <h2 className="heading mt-4 text-[clamp(2.6rem,6vw,5rem)]">Let&apos;s build something.</h2>
        <p className="mx-auto mt-5 max-w-lg text-lg">{profile.availability}</p>
      </div>
      <div className="relative mt-8 flex flex-wrap justify-center gap-2">
        <a href={`mailto:${profile.email}`} className="btn btn-primary">{profile.email}</a>
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn">GitHub ↗</a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn">LinkedIn ↗</a>
      </div>
      <p className="absolute bottom-6 text-sm text-dim">© {new Date().getFullYear()} {profile.shortName}</p>
    </section>
  );
}

export default function Landing() {
  return (
    <WorldProvider>
      <Nav />
      <main>
        <Hero />
        <Islands />
        <BrainGraph />
        <Finale />
      </main>
    </WorldProvider>
  );
}
