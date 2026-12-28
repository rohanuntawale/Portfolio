import Link from "next/link";
import { pages } from "@/data/graph";
import { profile } from "@/data/profile";

export default function PageShell({
  href,
  title,
  kicker,
  intro,
  children,
}: {
  href: string;
  title: string;
  kicker?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  const i = pages.findIndex((p) => p.href === href);
  const next = pages[i + 1] ?? { href: "/", label: "Home" };

  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-10 md:pt-16">
      <header className="mb-10 md:mb-14">
        <p className="no-print mb-4 flex items-center gap-3 font-data text-xs uppercase tracking-wider text-dim">
          <span className="sector">S{i + 1}</span>
          {kicker ?? `Sector ${i + 1} of ${pages.length}`}
        </p>
        <h1 className="heading text-6xl md:text-8xl">{title}</h1>
        <div aria-hidden="true" className="kerb no-print mt-5 w-28" />
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-dim">{intro}</p>}
      </header>
      {children}
      <footer className="no-print mt-20 flex flex-wrap items-baseline justify-between gap-4 border-t border-hairline pt-6">
        <p className="text-sm text-dim">
          © {new Date().getFullYear()} {profile.shortName}
        </p>
        <Link href={next.href} className="group flex items-center gap-3 hover:text-signal">
          <span className="font-data text-xs uppercase text-dim">{i + 1 < pages.length ? `Next sector S${i + 2}` : "Back to the grid"}</span>
          <span className="heading text-2xl">{next.label} →</span>
        </Link>
      </footer>
    </main>
  );
}
