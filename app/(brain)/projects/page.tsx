import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageShell from "@/components/nav/PageShell";
import { Reveal, Tilt } from "@/components/nav/Motion";
import ProjectDemo from "@/components/demos/ProjectDemo";
import { otherBuilds, projects, TINTS } from "@/data/projects";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Projects" };

const tint = (i: number) => ({ "--tint": TINTS[i] }) as CSSProperties;

function Links({ href, live }: { href?: string; live?: string }) {
  if (!href && !live) return <p className="text-sm text-dim">Code is not public.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {live && (
        <a href={live} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
          Live site ↗
        </a>
      )}
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
          Code ↗
        </a>
      )}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <PageShell
      href="/projects"
      title="Projects"
      view="valley"
      kicker="What I've built"
      intro="Five projects, each with a short writeup and a small demo you can try on the page."
      aside={
        <ol className="grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {projects.map((p, i) => (
            <li key={p.id} className={`min-w-0 ${i === projects.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
              <Tilt className="glass h-full min-w-0" style={tint(i)}>
                <a href={`#${p.id}`} className="group flex h-full min-w-0 flex-col p-4">
                  <span className="font-data text-xs" style={{ color: TINTS[i] }}>{p.index}</span>
                  <span className="heading mt-3 min-w-0 text-base leading-tight break-words sm:text-lg">{p.title}</span>
                  <span className="mt-2 min-w-0 break-words text-xs text-dim">{p.category}</span>
                  <span aria-hidden="true" className="mt-auto pt-4 text-sm transition-transform duration-300 group-hover:translate-y-1" style={{ color: TINTS[i] }}>↓</span>
                </a>
              </Tilt>
            </li>
          ))}
        </ol>
      }
    >
      <div className="mt-16 space-y-28 md:mt-56 md:space-y-40">
        {projects.map((p, i) => (
          <article key={p.id} id={p.id} data-view={`island-${i}`} className="scroll-mt-28 pt-[38dvh] wide:w-[58%] wide:pt-0" style={tint(i)}>
            <Reveal>
              <header className="shadow-text mb-8">
                <p className="eyebrow tag" style={{ color: TINTS[i] }}>{p.index} / {String(projects.length).padStart(2, "0")} · {p.category}</p>
                <h2 className="heading mt-3 break-words text-5xl md:text-7xl">{p.title}</h2>
                <p className="mt-4 text-xl leading-snug">{p.tagline}</p>
              </header>
            </Reveal>
            <Reveal delay={80}>
            <div className="glass space-y-8 p-5 md:p-8">
              <div>
                <h3 className="eyebrow mb-2" style={{ color: TINTS[i] }}>Problem</h3>
                <p className="text-lg leading-snug">{p.problem}</p>
              </div>
              <ProjectDemo id={p.id} index={p.index} />
              <div>
                <h3 className="eyebrow mb-3" style={{ color: TINTS[i] }}>How it works</h3>
                <div className="space-y-3 leading-relaxed text-paper/85">
                  {p.description.map((d) => (
                    <p key={d}>{d}</p>
                  ))}
                </div>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {p.highlights.map((h) => (
                  <li key={h} className="rounded-xl border border-paper/10 bg-paper/5 p-3 text-sm leading-snug text-paper/90">
                    <span aria-hidden="true" className="mb-2 block h-1 w-6 rounded-full" style={{ background: TINTS[i] }} />
                    {h}
                  </li>
                ))}
              </ul>
              <ul className="flex flex-wrap gap-1.5" aria-label="Stack">
                {p.stack.map((s) => <li key={s} className="chip">{s}</li>)}
              </ul>
              <Links href={p.href} live={p.live} />
            </div>
            </Reveal>
          </article>
        ))}
      </div>

      <section data-view="stars" className="mt-32" aria-labelledby="other-builds">
        <Reveal>
          <h2 id="other-builds" className="heading shadow-text mb-8 text-5xl md:text-6xl">Other builds</h2>
        </Reveal>
        <ul className="grid gap-4 md:grid-cols-3">
          {otherBuilds.map((b, i) => (
            <li key={b.title}>
              <Reveal delay={i * 100} className="h-full">
                <Tilt className="glass flex h-full flex-col gap-3 p-6" style={tint(i + 1)}>
                  <h3 className="heading min-w-0 break-words text-2xl">{b.title}</h3>
                  <p className="text-paper/85">{b.summary}</p>
                  <p className="min-w-0 break-words font-data text-xs text-dim">{b.stack}</p>
                  <div className="mt-auto pt-2"><Links href={b.href} live={b.live} /></div>
                </Tilt>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-paper/80">
          The rest of my repos are on{" "}
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="link">
            GitHub
          </a>
          .
        </p>
      </section>
    </PageShell>
  );
}
