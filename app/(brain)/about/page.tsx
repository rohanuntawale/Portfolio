import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import PageShell from "@/components/nav/PageShell";
import { Reveal, Tilt } from "@/components/nav/Motion";
import SkillExplorer from "@/components/nav/SkillExplorer";
import { profile } from "@/data/profile";
import { projects, TINTS } from "@/data/projects";
import { trophies } from "@/data/achievements";

export const metadata: Metadata = { title: "About" };

const CHAPTERS = ["Now", "At work", "What I build"];
const FEATURED = ["qwen-gate", "speaktwin", "vannikawachh"].map((id) => projects.findIndex((p) => p.id === id));
const tint = (c: string) => ({ "--tint": c }) as CSSProperties;

export default function AboutPage() {
  return (
    <PageShell href="/about" title="About" view="sunset" kicker={profile.role} compact>
      <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div className="space-y-4">
          {profile.bio.map((b, i) => (
            <div key={b} className="glass rise p-6 md:p-7" style={{ ...tint(TINTS[i]), animationDelay: `${200 + i * 120}ms` }}>
              <p className="eyebrow mb-3" style={{ color: TINTS[i] }}>{CHAPTERS[i]}</p>
              <p className="text-lg leading-relaxed text-paper/90">{b}</p>
            </div>
          ))}
          <div className="rise pt-4" style={{ animationDelay: "560ms" }}>
            <p className="eyebrow shadow-text mb-3 text-paper/85">Projects that show this</p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURED.map((i) => (
                <li key={projects[i].id} className="min-w-0">
                  <Tilt className="glass h-full min-w-0" style={tint(TINTS[i])}>
                    <Link href={`/projects#${projects[i].id}`} className="group block h-full min-w-0 p-4">
                      <span className="heading block min-w-0 break-words text-xl leading-tight" style={{ color: TINTS[i] }}>{projects[i].title}</span>
                      <span className="mt-2 block min-w-0 break-words text-sm text-paper/80">{projects[i].category}</span>
                      <span aria-hidden="true" className="mt-3 inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
                    </Link>
                  </Tilt>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rise order-first md:sticky md:top-24 md:order-none" style={{ animationDelay: "150ms" }}>
          <div className="float mx-auto max-w-xs">
            <Tilt className="glass overflow-hidden p-0" max={10}>
              <div className="relative h-80 overflow-hidden bg-[linear-gradient(180deg,#2b2a6b,#ff8a5c)]">
                <Image src="/portrait/rohan.webp" alt={`Portrait of ${profile.shortName}`} width={720} height={858} sizes="320px" className="absolute inset-x-0 bottom-0 mx-auto h-full w-auto object-contain object-bottom" />
              </div>
              <dl className="grid grid-cols-2 gap-px bg-paper/10 text-sm">
                {[
                  ["Based in", profile.base],
                  ["Graduating", String(profile.gradYear)],
                  ["Languages", profile.languages.join(", ")],
                  ["Looking for", "AI Engineer roles"],
                ].map(([k, v]) => (
                  <div key={k} className="bg-ink/90 px-4 py-3">
                    <dt className="font-data text-[10px] uppercase tracking-wider text-dim">{k}</dt>
                    <dd className="mt-0.5">{v}</dd>
                  </div>
                ))}
              </dl>
            </Tilt>
          </div>
        </div>
      </div>

      <section id="skills" data-view="stars" className="mt-20 scroll-mt-28">
        <Reveal>
          <p className="eyebrow text-accent">Skills</p>
          <h2 className="heading shadow-text mb-8 mt-3 text-5xl md:text-6xl">What I used, by project</h2>
          <SkillExplorer />
        </Reveal>
      </section>

      <section className="mt-24">
        <Reveal>
          <h2 className="heading shadow-text mb-8 text-5xl md:text-6xl">Off the keyboard</h2>
        </Reveal>
        <ul className="grid gap-4 sm:grid-cols-2">
          {trophies.map((t, i) => (
            <li key={t.title}>
              <Reveal delay={i * 120}>
                <Tilt className="glass p-6" style={tint(i ? TINTS[4] : TINTS[2])}>
                  <p className="heading min-w-0 break-words text-3xl" style={{ color: i ? TINTS[4] : TINTS[2] }}>{t.place}</p>
                  <p className="mt-2 break-words">{t.title}</p>
                  <p className="break-words text-sm text-dim">{t.event}</p>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
