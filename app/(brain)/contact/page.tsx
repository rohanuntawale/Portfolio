import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageShell from "@/components/nav/PageShell";
import CopyEmail from "@/components/nav/CopyEmail";
import { Reveal, Tilt } from "@/components/nav/Motion";
import { profile } from "@/data/profile";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const rows = [
    { label: "GitHub", value: "github.com/rohanuntawale", href: profile.github, tint: "#5ee0c8" },
    { label: "LinkedIn", value: "linkedin.com/in/rohan-untawale", href: profile.linkedin, tint: "#6fb7ff" },
    { label: "Resume", value: "PDF", href: profile.resumeUrl, tint: "#ffc857", download: true },
  ];
  return (
    <PageShell href="/contact" title="Contact" view="planet" kicker={profile.base} intro={`${profile.availability} Email is the fastest way to reach me.`} compact>
      <Reveal>
        <div className="glass p-6 md:p-10">
          <p className="eyebrow mb-4 text-accent">Email</p>
          <a href={`mailto:${profile.email}`} className="heading block break-all text-[clamp(1.4rem,4.6vw,3.6rem)] text-signal transition-colors duration-300 hover:text-paper">
            {profile.email}
          </a>
          <div className="mt-8 flex flex-wrap gap-2">
            <a href={`mailto:${profile.email}`} className="btn btn-primary">
              Write an email
            </a>
            <CopyEmail email={profile.email} />
          </div>
        </div>
      </Reveal>

      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {rows.map((r, i) => (
          <li key={r.label}>
            <Reveal delay={i * 100} className="h-full">
              <Tilt className="glass h-full" style={{ "--tint": r.tint } as CSSProperties}>
                <a
                  href={r.href}
                  {...(r.download ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}
                  className="group flex h-full flex-col gap-3 p-6"
                >
                  <span className="flex items-center justify-between">
                    <span className="heading min-w-0 break-words text-3xl" style={{ color: r.tint }}>{r.label}</span>
                    <span aria-hidden="true" className="text-xl transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">{r.download ? "↓" : "↗"}</span>
                  </span>
                  <span className="break-all font-data text-sm text-dim">{r.value}</span>
                </a>
              </Tilt>
            </Reveal>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
