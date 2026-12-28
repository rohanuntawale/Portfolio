import type { Metadata } from "next";
import PageShell from "@/components/nav/PageShell";
import { seasons } from "@/data/experience";

export const metadata: Metadata = { title: "Journey" };

const FROM = 2020;
const TO = 2028;
const pct = (y: number) => `${((y - FROM) / (TO - FROM)) * 100}%`;
const years = Array.from({ length: TO - FROM + 1 }, (_, i) => FROM + i);

export default function JourneyPage() {
  return (
    <PageShell href="/journey" title="Journey" kicker="Season calendar" intro="Work and education, drawn to scale.">
      <figure className="panel mb-14 p-4 md:p-6" aria-label="Timeline from 2020 to 2028">
        <figcaption className="mb-5 flex justify-between font-data text-[11px] uppercase tracking-wider text-dim">
          <span>Calendar</span>
          <span>{FROM}–{TO}</span>
        </figcaption>
        <div className="relative space-y-3">
          {[...seasons].reverse().map((s) => (
            <a key={s.id} href={`#${s.id}`} className="group relative block h-10">
              <span
                className={`absolute bottom-0 h-3 ${s.kind === "internship" ? "bg-signal" : "bg-paper/70"} group-hover:bg-signal`}
                style={{ left: pct(s.start), width: `max(6px, ${pct(FROM + s.end - s.start)})` }}
              />
              <span
                className={`absolute top-0 whitespace-nowrap text-xs text-dim group-hover:text-paper ${s.start > 2025 ? "-translate-x-full" : ""}`}
                style={{ left: pct(s.start > 2025 ? s.end : s.start) }}
              >
                {s.kind === "internship" ? "GIGZS" : s.kind === "education" ? "B.Tech CSE" : s.title}
              </span>
            </a>
          ))}
        </div>
        <div className="relative mt-4 h-8 border-t border-dim">
          {years.map((y) => (
            <span key={y} className="absolute top-0 -translate-x-1/2" style={{ left: pct(y) }}>
              <span className="mx-auto block h-2 w-px bg-dim" />
              <span className={`font-data text-[11px] text-dim ${y % 2 ? "hidden sm:block" : "block"}`}>{y}</span>
            </span>
          ))}
        </div>
      </figure>

      <ol className="border-t border-hairline">
        {seasons.map((s, i) => (
          <li key={s.id} id={s.id} className="grid scroll-mt-28 gap-3 border-b border-hairline py-8 md:grid-cols-[12rem_1fr] md:gap-8">
            <div>
              <p className="font-data text-[11px] uppercase tracking-wider text-dim">Round</p>
              <p className={`heading text-5xl ${s.kind === "internship" ? "text-signal" : "text-paper"}`}>{String(seasons.length - i).padStart(2, "0")}</p>
              <p className="mt-2 font-data text-sm text-dim">{s.period}</p>
            </div>
            <div>
              <h2 className="heading text-3xl md:text-4xl">{s.title}</h2>
              <p className="mt-1.5 text-dim">
                {s.org}
                {s.result && <span className="ml-2 font-data text-sm text-paper/80">{s.result}</span>}
              </p>
              {s.details.length > 0 && (
                <ul className="mt-4 max-w-2xl space-y-2 text-paper/80">
                  {s.details.map((d) => (
                    <li key={d} className="flex gap-2.5 leading-relaxed">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-signal" />
                      {d}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}
