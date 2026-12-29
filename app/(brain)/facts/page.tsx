import type { Metadata } from "next";
import PageShell from "@/components/nav/PageShell";
import { profile } from "@/data/profile";
import { skillGroups } from "@/data/skills";
import { projects } from "@/data/projects";
import { seasons } from "@/data/experience";
import { trophies } from "@/data/achievements";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Rohan Untawale, AI engineer: skills, internship, projects, and education.",
};

export default function FactsPage() {
  return (
    <PageShell href="/facts" title="Resume" intro={`${profile.shortName} · ${profile.role} · ${profile.base}`} view="night" kicker={profile.base} compact>
      <div className="print-sheet glass rise max-w-4xl p-5 md:p-10" style={{ animationDelay: "220ms" }}>
        <div className="mb-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <a href={`mailto:${profile.email}`} className="link">{profile.email}</a>
          <a href={profile.github} className="link">GitHub</a>
          <a href={profile.linkedin} className="link">LinkedIn</a>
          <a href={profile.resumeUrl} download className="btn btn-sm no-print">Download PDF</a>
        </div>

        <Section n={1} title="Summary">
          <p className="leading-relaxed text-paper/85">{profile.bio.join(" ")} {profile.availability}</p>
        </Section>

        <Section n={2} title="Skills">
          <dl className="space-y-2">
            {skillGroups.map((g) => (
              <div key={g.id} className="grid gap-1 sm:grid-cols-[13rem_1fr]">
                <dt className="min-w-0 break-words font-semibold">{g.name}</dt>
                <dd className="text-paper/80">{g.skills.map((s) => s.name).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section n={3} title="Experience and education">
          <ul className="space-y-6">
            {seasons.map((s) => (
              <li key={s.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="min-w-0 break-words font-semibold">{s.title}</h3>
                  <span className="font-data text-sm text-dim">{s.period}</span>
                </div>
                <p className="text-sm text-dim">
                  {s.org}
                  {s.result ? ` · ${s.result}` : ""}
                </p>
                {s.details.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-paper/80">
                    {s.details.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Section>

        <Section n={4} title="Projects">
          <ul className="space-y-5">
            {projects.map((p) => (
              <li key={p.id}>
                <h3 className="min-w-0 break-words font-semibold">
                  <span className="mr-2 font-data text-sm text-signal">{p.index}</span>
                  {p.title} <span className="font-normal text-dim">· {p.category}</span>
                </h3>
                <p className="mt-1 text-paper/80">{p.description[0]}</p>
                <p className="mt-1 font-data text-xs text-dim">{p.stack.join(", ")}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section n={5} title="Activities and languages">
          <ul className="text-paper/80">
            {trophies.map((t) => (
              <li key={t.title}>{t.place}, {t.title} ({t.event})</li>
            ))}
            <li>Languages: {profile.languages.join(", ")}</li>
          </ul>
        </Section>
      </div>
    </PageShell>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10 last:mb-0">
      <h2 className="mb-4 flex items-center gap-3 border-b border-hairline pb-2">
        <span aria-hidden="true" className="eyebrow no-print text-signal">{String(n).padStart(2, "0")}</span>
        <span className="heading text-2xl">{title}</span>
      </h2>
      {children}
    </section>
  );
}
