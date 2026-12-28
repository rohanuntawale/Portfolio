import type { Metadata } from "next";
import PageShell from "@/components/nav/PageShell";
import CopyEmail from "@/components/nav/CopyEmail";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const rows = [
    { label: "GitHub", value: "github.com/rohanuntawale", href: profile.github },
    { label: "LinkedIn", value: "linkedin.com/in/rohan-untawale", href: profile.linkedin },
  ];
  return (
    <PageShell href="/contact" title="Contact" kicker="Pit radio" intro={profile.availability}>
      <a href={`mailto:${profile.email}`} className="heading block break-all text-[clamp(1.8rem,6vw,4.5rem)] normal-case text-signal hover:text-paper">
        {profile.email}
      </a>
      <div className="mt-6 flex flex-wrap gap-2">
        <a href={`mailto:${profile.email}`} className="btn btn-primary">
          Write an email
        </a>
        <CopyEmail email={profile.email} />
      </div>

      <ul className="mt-16 max-w-2xl border-t border-hairline">
        {rows.map((r) => (
          <li key={r.label} className="border-b border-hairline">
            <a href={r.href} target="_blank" rel="noopener noreferrer" className="flex flex-wrap items-baseline justify-between gap-2 py-4 hover:text-signal">
              <span className="heading text-2xl">{r.label}</span>
              <span className="font-data text-sm text-dim">{r.value} ↗</span>
            </a>
          </li>
        ))}
        <li className="border-b border-hairline">
          <a href={profile.resumeUrl} download className="flex flex-wrap items-baseline justify-between gap-2 py-4 hover:text-signal">
            <span className="heading text-2xl">Resume</span>
            <span className="font-data text-sm text-dim">PDF ↓</span>
          </a>
        </li>
      </ul>
    </PageShell>
  );
}
