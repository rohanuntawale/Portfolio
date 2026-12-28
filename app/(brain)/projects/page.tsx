import type { Metadata } from "next";
import PageShell from "@/components/nav/PageShell";
import ProjectDemo from "@/components/demos/ProjectDemo";
import { otherBuilds, projects, type Project, type ProjectId } from "@/data/projects";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Projects" };

/** Each case study gets its own arrangement. */
const LAYOUT: Record<ProjectId, "wide" | "left" | "right"> = {
  vannikawachh: "wide",
  "qwen-gate": "right",
  speaktwin: "left",
  secondbrain: "wide",
  autopilot: "right",
};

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

function Writeup({ p, split = false }: { p: Project; split?: boolean }) {
  return (
    <div className={split ? "grid gap-8 lg:grid-cols-[1.4fr_1fr]" : "space-y-6"}>
      <div className="space-y-6">
      <div>
        <h3 className="mb-1.5 font-data text-xs uppercase tracking-wider text-signal">Problem</h3>
        <p className="text-lg leading-snug">{p.problem}</p>
      </div>
      <div>
        <h3 className="mb-2 font-data text-xs uppercase tracking-wider text-signal">What was built</h3>
        <div className="space-y-3 leading-relaxed text-paper/80">
          {p.description.map((d) => (
            <p key={d}>{d}</p>
          ))}
        </div>
      </div>
      </div>
      <div className="space-y-6">
      <ul className="space-y-1.5 text-sm text-paper/85">
        {p.highlights.map((h) => (
          <li key={h} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-signal" />
            {h}
          </li>
        ))}
      </ul>
      <p className="border-t border-hairline pt-3 font-data text-[13px] text-dim">{p.stack.join(" / ")}</p>
      <Links href={p.href} live={p.live} />
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <PageShell href="/projects" title="Projects" kicker="Race programme" intro="Five things I've built. Each one has a small demo you can try.">
      <div className="mb-16 border border-hairline bg-raised">
      <div className="flex justify-between border-b border-hairline bg-ink px-3 py-2 font-data text-[11px] uppercase tracking-wider text-dim">
        <span>Entry list</span>
        <span>{projects.length} corners</span>
      </div>
      <ol>
        {projects.map((p) => (
          <li key={p.id} className="border-b border-hairline last:border-b-0">
            <a href={`#${p.id}`} className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 px-3 py-3 hover:bg-ink md:grid-cols-[3rem_12rem_1fr_auto]">
              <span className="sector self-center">{p.index}</span>
              <span className="heading text-xl group-hover:text-signal">{p.title}</span>
              <span className="col-start-2 text-sm text-dim md:col-start-auto">{p.tagline}</span>
              <span className="hidden font-data text-xs text-dim md:block">{p.category}</span>
            </a>
          </li>
        ))}
      </ol>
      </div>

      <div className="space-y-24">
        {projects.map((p) => {
          const layout = LAYOUT[p.id];
          return (
            <article key={p.id} id={p.id} className="scroll-mt-28">
              <header className="mb-6 flex items-end gap-4">
                <span className="flex flex-col">
                  <span className="font-data text-[10px] uppercase tracking-wider text-dim">Corner</span>
                  <span className="heading text-5xl text-signal md:text-6xl">{p.index}</span>
                </span>
                <div>
                  <h2 className="heading text-4xl md:text-5xl">{p.title}</h2>
                  <p className="mt-1.5 text-dim">{p.category}</p>
                </div>
              </header>
              <div aria-hidden="true" className="mb-8 flex h-1.5">
                <span className="kerb w-32" />
                <span className="mt-auto h-px flex-1 bg-hairline" />
              </div>
              {layout === "wide" ? (
                <div className="space-y-8">
                  <ProjectDemo id={p.id} index={p.index} />
                  <Writeup p={p} split />
                </div>
              ) : (
                <div className="grid items-start gap-8 lg:grid-cols-2">
                  <div className={layout === "right" ? "lg:order-2 lg:sticky lg:top-20" : "lg:sticky lg:top-20"}>
                    <ProjectDemo id={p.id} index={p.index} />
                  </div>
                  <Writeup p={p} />
                </div>
              )}
            </article>
          );
        })}
      </div>

      <section className="mt-24" aria-labelledby="other-builds">
        <h2 id="other-builds" className="heading mb-6 text-4xl">Support races</h2>
        <ul className="border-t border-hairline">
          {otherBuilds.map((b) => (
            <li key={b.title} className="grid gap-2 border-b border-hairline py-4 md:grid-cols-[12rem_1fr_auto] md:items-center md:gap-6">
              <h3 className="font-semibold">{b.title}</h3>
              <div>
                <p className="text-paper/80">{b.summary}</p>
                <p className="mt-1 font-data text-xs text-dim">{b.stack}</p>
              </div>
              <Links href={b.href} live={b.live} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-dim">
          Everything else is on{" "}
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="link">
            GitHub
          </a>
          .
        </p>
      </section>
    </PageShell>
  );
}
