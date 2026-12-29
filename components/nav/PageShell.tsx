import Link from "next/link";
import { pages } from "@/data/graph";
import { profile } from "@/data/profile";

export default function PageShell({
  href,
  title,
  intro,
  view,
  kicker,
  aside,
  compact = false,
  children,
}: {
  href: string;
  title: string;
  intro?: string;
  /** Camera view in the 3D world behind this page. */
  view: string;
  kicker?: string;
  aside?: React.ReactNode;
  compact?: boolean;
  children: React.ReactNode;
}) {
  const i = pages.findIndex((p) => p.href === href);
  const next = pages[i + 1] ?? { href: "/", label: "Home" };

  return (
    <>
      <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 bg-[linear-gradient(90deg,rgba(14,16,36,0.55),rgba(14,16,36,0.15)_70%)]" />
      <main className="relative mx-auto max-w-6xl px-5 pb-12">
        <header data-view={view} className={`flex flex-col justify-end pb-10 pt-32 ${compact ? "md:pt-28" : "min-h-[62dvh] md:min-h-[70dvh] md:pb-14"}`}>
          <div className="shadow-text">
            <p className="eyebrow tag no-print rise mb-4 text-accent">
              {String(i + 1).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}
              {kicker && <span className="text-paper/80"> · {kicker}</span>}
            </p>
            <h1 className="heading rise text-6xl md:text-9xl" style={{ animationDelay: "80ms" }}>{title}</h1>
            {intro && <p className="rise mt-5 max-w-xl text-lg leading-relaxed text-paper/95 md:text-xl" style={{ animationDelay: "160ms" }}>{intro}</p>}
          </div>
          {aside && <div className="rise mt-8" style={{ animationDelay: "240ms" }}>{aside}</div>}
        </header>
        {children}
        <footer className="no-print mt-24">
          <Link href={next.href} className="glass group flex items-center justify-between gap-4 p-6 md:p-10">
            <span>
              <span className="eyebrow block text-accent">Next stop</span>
              <span className="heading mt-2 block text-4xl transition-colors duration-300 group-hover:text-signal md:text-6xl">{next.label}</span>
            </span>
            <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-signal text-2xl text-ink transition-transform duration-500 group-hover:translate-x-2 group-hover:-rotate-45 md:h-20 md:w-20 md:text-3xl">→</span>
          </Link>
          <p className="mt-6 text-sm text-dim">© {new Date().getFullYear()} {profile.shortName}</p>
        </footer>
      </main>
    </>
  );
}
