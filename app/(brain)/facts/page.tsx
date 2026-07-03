import type { Metadata } from "next";
import VisitMarker from "@/components/notes/VisitMarker";
import PageBackground from "@/components/bg/PageBackground";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import { projects } from "@/data/projects";
import { seasons } from "@/data/experience";
import { trophies } from "@/data/achievements";

export const metadata: Metadata = {
  title: "Rohan Untawale — Resume",
  description:
    "Plain resume view: Rohan Untawale, AI/ML engineer. Skills, experience, projects, education.",
};

export default function FactsPage() {
  return (
    <>
      <PageBackground hue="paper" />
      <main className="relative z-10 mx-auto max-w-3xl px-5 pt-24 pb-16">
        <VisitMarker id="facts" />

      <div className="flex items-center justify-between mb-12">
        <p className="font-data text-[11px] tracking-[0.2em] text-dim">
          brain <span className="text-hairline">/</span>{" "}
          <span className="text-node-cyan">just-the-facts</span>
        </p>
        <a
          href={profile.resumeUrl}
          download
          className="font-data text-xs tracking-[0.15em] border border-node-cyan/50 text-node-cyan px-4 py-2 hover:bg-node-cyan hover:text-ink transition-colors"
        >
          DOWNLOAD PDF ↓
        </a>
      </div>

      <header className="mb-12">
        <h1 className="font-display text-3xl md:text-4xl mb-2">
          {profile.name}
        </h1>
        <p className="font-body italic text-dim">
          {profile.role} · {profile.base}, {profile.nationality}
        </p>
        <p className="font-data text-xs text-dim mt-3 flex flex-wrap gap-x-5 gap-y-1">
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-node-cyan transition-colors"
          >
            {profile.email}
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-node-cyan transition-colors"
          >
            github.com/rohanuntawale
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-node-cyan transition-colors"
          >
            linkedin.com/in/rohan-untawale
          </a>
          <span>{profile.phone}</span>
        </p>
      </header>

      <Section title="Profile">
        <p className="font-body text-[15px] text-dim leading-[1.75]">
          Computer Science undergraduate (B.Tech CSE, G H Raisoni College of
          Engineering, 2023–2027) with practical experience in Artificial
          Intelligence, Machine Learning, Computer Vision and Python
          development. Currently an AI Engineering Intern at GIGZS. Skilled in
          data validation, model training and testing, debugging and
          performance optimization.
        </p>
      </Section>

      <Section title="Skills">
        <dl className="space-y-3">
          {skillGroups.map((g) => (
            <div key={g.id} className="grid sm:grid-cols-[190px_1fr] gap-1">
              <dt className="font-data text-[11px] tracking-[0.1em] text-node-violet uppercase pt-0.5">
                {g.name}
              </dt>
              <dd className="font-body text-sm text-paper/85">
                {g.skills.map((s) => s.name).join(" · ")}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Experience & Education">
        <ul className="space-y-6">
          {seasons.map((s) => (
            <li key={s.id}>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h3 className="font-body font-semibold text-paper">
                  {s.title}
                </h3>
                <span className="font-data text-[10px] tracking-[0.1em] text-dim">
                  {s.org.toUpperCase()} · {s.period}
                  {s.result ? ` · ${s.result}` : ""}
                </span>
              </div>
              {s.details.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {s.details.map((d) => (
                    <li
                      key={d}
                      className="font-body text-sm text-dim leading-relaxed pl-4 relative before:content-['–'] before:absolute before:left-0"
                    >
                      {d}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Projects">
        <ul className="space-y-5">
          {projects.map((p) => (
            <li key={p.id}>
              <div className="flex flex-wrap items-baseline gap-x-3 mb-1">
                <h3 className="font-body font-semibold text-paper">
                  {p.title}
                </h3>
                <span className="font-data text-[10px] tracking-[0.1em] text-dim">
                  {p.stack.join(" · ").toUpperCase()}
                </span>
              </div>
              <p className="font-body text-sm text-dim leading-[1.7]">
                {p.description[0]}
              </p>
            </li>
          ))}
        </ul>
        <p className="font-body text-sm text-dim mt-4">
          Code:{" "}
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="wikilink"
          >
            github.com/rohanuntawale
          </a>
        </p>
      </Section>

      <Section title="Activities & Languages">
        <ul className="space-y-1 mb-3">
          {trophies.map((t) => (
            <li key={t.title} className="font-body text-sm text-dim">
              {t.title} ({t.event})
            </li>
          ))}
        </ul>
        <p className="font-body text-sm text-dim">
          Languages: {profile.languages.join(", ")}
        </p>
      </Section>
      </main>
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <h2 className="font-data text-[11px] tracking-[0.35em] text-node-cyan uppercase mb-4">
        {title}
      </h2>
      {children}
    </section>
  );
}
