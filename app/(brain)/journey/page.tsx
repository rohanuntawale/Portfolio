import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageShell from "@/components/nav/PageShell";
import { Reveal, Tilt } from "@/components/nav/Motion";
import Trail from "@/components/nav/Trail";
import { seasons, type Season } from "@/data/experience";

export const metadata: Metadata = { title: "Journey" };

const COLORS = ["#ff7a59", "#ffc857", "#5ee0c8", "#b48cff"];
const VIEWS = ["dusk", "twilight", "stars", "planet"];
const KIND: Record<Season["kind"], string> = { internship: "Internship", education: "University", school: "School" };
const color = (s: Season) => COLORS[seasons.indexOf(s) % COLORS.length];

export default function JourneyPage() {
  return (
    <PageShell href="/journey" title="Journey" view="dusk" kicker="2020 to now" intro="Internship, college, and school, starting with the latest.">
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
                    <h2 className="heading mt-3 min-w-0 break-words text-3xl leading-tight md:text-4xl">{s.title}</h2>
                    <p className="mt-2 break-words text-dim">{s.org}</p>
                    {s.result && <p className="chip mt-4 inline-block max-w-full break-words">{s.result}</p>}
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
