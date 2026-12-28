import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import PageShell from "@/components/nav/PageShell";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { trophies } from "@/data/achievements";

export const metadata: Metadata = { title: "About" };

const allSkills = skillGroups.flatMap((g) => g.skills);

export default function AboutPage() {
  const unlinked = allSkills.filter((s) => s.used.length === 0);
  return (
    <PageShell href="/about" title="About" kicker="Driver profile">
      <div className="grid gap-10 md:grid-cols-[1fr_16rem]">
        <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-paper/85">
          {profile.bio.map((b) => (
            <p key={b}>{b}</p>
          ))}
          <p>
            The clearest examples are{" "}
            <Link href="/projects#qwen-gate" className="link">Qwen-Gate</Link>,{" "}
            <Link href="/projects#speaktwin" className="link">SpeakTwin</Link> and{" "}
            <Link href="/projects#vannikawachh" className="link">VanniKawachh</Link>.
          </p>
        </div>
        <div className="panel h-fit border-l-4 border-l-signal">
          <div className="relative h-56 overflow-hidden border-b border-hairline bg-[url('/star-chart.svg')] bg-[length:500px] bg-center">
            <span aria-hidden="true" className="heading absolute left-3 top-3 text-5xl">44</span>
            <Image src="/portrait/rohan.webp" alt={`Portrait of ${profile.shortName}`} width={720} height={858} sizes="256px" className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-none -translate-x-1/2" />
          </div>
        <dl className="divide-y divide-hairline text-sm">
          {[
            ["Based in", profile.base],
            ["Graduating", String(profile.gradYear)],
            ["Languages", profile.languages.join(", ")],
            ["Looking for", "AI Engineer roles"],
          ].map(([k, v]) => (
            <div key={k} className="px-4 py-3">
              <dt className="font-data text-[11px] uppercase tracking-wider text-dim">{k}</dt>
              <dd className="mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>
        </div>
      </div>

      <section id="skills" className="mt-20 scroll-mt-28">
        <h2 className="heading mb-2 text-4xl md:text-5xl">Skills, by project</h2>
        <p className="mb-6 text-dim">Where each skill shows up in my work.</p>
        <ul className="border-t border-hairline">
          {projects.map((p) => (
            <li key={p.id} className="grid gap-2 border-b border-hairline py-4 md:grid-cols-[12rem_1fr] md:gap-6">
              <Link href={`/projects#${p.id}`} className="font-semibold hover:text-signal">
                <span className="sector mr-2">{p.index}</span>
                {p.title}
              </Link>
              <p className="text-paper/80">
                {allSkills.filter((s) => s.used.includes(p.id)).map((s) => s.name).join(" · ")}
              </p>
            </li>
          ))}
          <li className="grid gap-2 border-b border-hairline py-4 md:grid-cols-[12rem_1fr] md:gap-6">
            <span className="font-semibold text-dim">Also used</span>
            <p className="text-paper/80">{unlinked.map((s) => s.name).join(" · ")}</p>
          </li>
        </ul>
      </section>

      <section className="mt-20">
        <h2 className="heading mb-6 text-4xl md:text-5xl">Podiums</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {trophies.map((t) => (
            <li key={t.title} className="panel p-5">
              <p className="heading text-3xl text-signal">{t.place}</p>
              <p className="mt-2">{t.title}</p>
              <p className="text-sm text-dim">{t.event}</p>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
