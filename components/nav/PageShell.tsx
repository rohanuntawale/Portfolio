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
            {kicker && <p className="eyebrow no-print rise mb-4 text-accent">{kicker}</p>}
            <h1 className="heading rise text-6xl md:text-8xl" style={{ animationDelay: "80ms" }}>{title}</h1>
            {intro && <p className="rise mt-5 max-w-xl text-lg leading-relaxed text-paper/95 md:text-xl" style={{ animationDelay: "160ms" }}>{intro}</p>}
          </div>
          {aside && <div className="rise mt-8" style={{ animationDelay: "240ms" }}>{aside}</div>}
        </header>
        {children}
        <footer className="no-print mt-24">
          <Link href={next.href} className="glass group flex items-center justify-between gap-4 p-5 md:p-6">
            <span>
              <span className="eyebrow block text-accent">Next</span>
              <span className="heading mt-2 block min-w-0 break-words text-3xl transition-colors duration-300 group-hover:text-signal md:text-4xl">{next.label}</span>
            </span>
            <span aria-hidden="true" className="text-2xl transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
          <p className="mt-6 text-sm text-dim">© {new Date().getFullYear()} {profile.shortName}</p>
        </footer>
      </main>
    </>
  );
}
