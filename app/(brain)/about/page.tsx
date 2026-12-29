import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import PageShell from "@/components/nav/PageShell";
import { Reveal, Tilt } from "@/components/nav/Motion";
import SkillExplorer from "@/components/nav/SkillExplorer";
import { profile } from "@/data/profile";
import { projects, TINTS } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { trophies } from "@/data/achievements";

export const metadata: Metadata = { title: "About" };

const allSkills = skillGroups.flatMap((g) => g.skills);
const CHAPTERS = ["Now", "At work", "What I build"];
const FEATURED = ["qwen-gate", "speaktwin", "vannikawachh"].map((id) => projects.findIndex((p) => p.id === id));
const tint = (c: string) => ({ "--tint": c }) as CSSProperties;

export default function AboutPage() {
  return (
    <PageShell href="/about" title="About" view="sunset" kicker={profile.role} compact>
      <div className="grid items-start gap-8 md:grid-cols-[1fr_20rem] lg:gap-14">
        <div className="space-y-4">
          {profile.bio.map((b, i) => (
            <div key={b} className="glass rise p-6 md:p-7" style={{ ...tint(TINTS[i]), animationDelay: `${200 + i * 120}ms` }}>
              <p className="eyebrow mb-3" style={{ color: TINTS[i] }}>{CHAPTERS[i]}</p>
              <p className="text-lg leading-relaxed text-paper/90">{b}</p>
            </div>
          ))}
          <div className="rise pt-4" style={{ animationDelay: "560ms" }}>
            <p className="eyebrow shadow-text mb-3 text-paper/85">The clearest examples</p>
            <ul className="grid gap-3 sm:grid-cols-3">
              {FEATURED.map((i) => (
                <li key={projects[i].id}>
                  <Tilt className="glass h-full" style={tint(TINTS[i])}>
                    <Link href={`/projects#${projects[i].id}`} className="group block h-full p-4">
                      <span className="heading block text-xl" style={{ color: TINTS[i] }}>{projects[i].title}</span>
                      <span className="mt-2 block text-sm text-paper/80">{projects[i].category}</span>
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
              <div className="relative h-72 overflow-hidden bg-[linear-gradient(180deg,#2b2a6b,#ff8a5c)]">
                <span aria-hidden="true" className="spin-slow absolute left-1/2 top-6 -ml-28 h-56 w-56 rounded-full border border-dashed border-paper/50" />
                <Image src="/portrait/rohan.webp" alt={`Portrait of ${profile.shortName}`} width={720} height={858} sizes="320px" priority className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2" />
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

      <div aria-hidden="true" className="relative -mx-5 mt-20 overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="marquee flex w-max">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 gap-8 pr-8">
              {allSkills.map((s, i) => (
                <span key={s.name} className="heading whitespace-nowrap text-3xl md:text-5xl" style={{ color: i % 3 === 0 ? TINTS[i % TINTS.length] : "rgba(255,244,230,0.35)" }}>
                  {s.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section id="skills" data-view="stars" className="mt-16 scroll-mt-28">
        <Reveal>
          <p className="eyebrow text-accent">Toolbox</p>
          <h2 className="heading shadow-text mb-8 mt-3 text-5xl md:text-6xl">Skills, by project</h2>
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
                <Tilt className="glass flex items-center gap-5 p-6" style={tint(i ? TINTS[4] : TINTS[2])}>
                  <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 text-2xl" style={{ borderColor: i ? TINTS[4] : TINTS[2], color: i ? TINTS[4] : TINTS[2] }}>
                    {i ? "II" : "I"}
                  </span>
                  <div>
                    <p className="heading text-3xl" style={{ color: i ? TINTS[4] : TINTS[2] }}>{t.place}</p>
                    <p className="mt-2">{t.title}</p>
                    <p className="text-sm text-dim">{t.event}</p>
                  </div>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
