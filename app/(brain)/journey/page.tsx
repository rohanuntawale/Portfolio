import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageShell from "@/components/nav/PageShell";
import { Reveal, Tilt } from "@/components/nav/Motion";
import Trail from "@/components/nav/Trail";
import { seasons, type Season } from "@/data/experience";

export const metadata: Metadata = { title: "Journey" };

const FROM = 2020;
const TO = 2028;
const pct = (y: number) => `${((y - FROM) / (TO - FROM)) * 100}%`;
const years = Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i);
const COLORS = ["#ff7a59", "#ffc857", "#5ee0c8", "#b48cff"];
const VIEWS = ["dusk", "twilight", "stars", "planet"];
const KIND: Record<Season["kind"], string> = { internship: "Internship", education: "University", school: "School" };
const color = (s: Season) => COLORS[seasons.indexOf(s) % COLORS.length];

export default function JourneyPage() {
  return (
    <PageShell href="/journey" title="Journey" view="sunset" kicker={`${FROM} to now`} intro="Work and education, drawn to scale.">
      <Reveal>
        <figure className="glass mb-20 p-5 md:p-8" aria-label="Timeline from 2020 to 2028">
          <figcaption className="mb-6 flex justify-between font-data text-[11px] uppercase tracking-wider text-dim">
            <span>Timeline</span>
            <span>{FROM}–{TO}</span>
          </figcaption>
          <div className="relative mx-2 space-y-4">
            {[...seasons].reverse().map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="group relative block h-10">
                <span className="absolute inset-x-0 bottom-1 h-1 rounded-full bg-paper/10" />
                <span
                  className="grow-x absolute bottom-0 h-3 min-w-3 rounded-full transition-[filter] group-hover:brightness-125"
                  style={{ left: pct(s.start), width: pct(FROM + s.end - s.start), background: color(s), boxShadow: `0 0 18px ${color(s)}`, animationDelay: `${300 + i * 150}ms` }}
                />
                <span
                  className={`absolute top-0 whitespace-nowrap text-xs text-paper/80 group-hover:text-paper ${s.start > 2025 ? "-translate-x-full" : ""}`}
                  style={{ left: pct(s.start > 2025 ? s.end : s.start) }}
                >
                  {s.kind === "internship" ? "GIGZS" : s.kind === "education" ? "B.Tech CSE" : s.title}
                </span>
              </a>
            ))}
          </div>
          <div className="relative mx-2 mt-6 h-8 border-t border-paper/20">
            {years.map((y) => (
              <span key={y} className="absolute top-0 -translate-x-1/2" style={{ left: pct(y) }}>
                <span className="mx-auto block h-2 w-px bg-paper/30" />
                <span className={`font-data text-[11px] text-dim ${y % 2 ? "hidden sm:block" : "block"}`}>{y}</span>
              </span>
            ))}
          </div>
        </figure>
      </Reveal>

      <Trail>
        <ol className="space-y-10 md:space-y-16">
          {seasons.map((s, i) => {
            const c = color(s);
            const right = i % 2 === 1;
            return (
              <li key={s.id} id={s.id} data-view={VIEWS[i % VIEWS.length]} className="relative scroll-mt-28 pl-10 md:grid md:grid-cols-2 md:gap-16 md:pl-0" style={{ "--tint": c } as CSSProperties}>
                <span aria-hidden="true" className="pulse-dot absolute left-3 top-8 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-ink md:left-1/2" style={{ background: c }} />
                <div className={`hidden items-start pt-4 md:flex ${right ? "md:order-1 justify-end text-right" : "md:order-2"}`}>
                  <Reveal delay={100}>
                    <p className="heading shadow-text text-8xl" style={{ color: c }}>{Math.floor(s.start)}</p>
                    <p className="eyebrow shadow-text mt-3 text-paper/85">{s.period}</p>
                  </Reveal>
                </div>
                <Reveal className={right ? "md:order-2" : "md:order-1"}>
                  <Tilt className="glass p-6 md:p-8" max={4}>
                    <p className="eyebrow" style={{ color: c }}>{KIND[s.kind]}</p>
                    <p className="mt-2 font-data text-sm text-dim md:hidden">{s.period}</p>
                    <h2 className="heading mt-3 text-3xl md:text-4xl">{s.title}</h2>
                    <p className="mt-2 text-dim">{s.org}</p>
                    {s.result && <p className="chip mt-4 inline-block">{s.result}</p>}
                    {s.details.length > 0 && (
                      <ul className="mt-5 space-y-3 text-paper/85">
                        {s.details.map((d) => (
                          <li key={d} className="flex gap-3 leading-relaxed">
                            <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c }} />
                            {d}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Tilt>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Trail>
    </PageShell>
  );
}
