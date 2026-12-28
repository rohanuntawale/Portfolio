import Link from "next/link";
import { pages } from "@/data/graph";
import { profile } from "@/data/profile";

export default function PageShell({
  href,
  title,
  intro,
  children,
}: {
  href: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  const i = pages.findIndex((p) => p.href === href);
  const next = pages[i + 1] ?? { href: "/", label: "Home" };

  return (
    <>
      <div aria-hidden="true" className="no-print pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[linear-gradient(180deg,#2b2a6b_0%,#6b3a6e_45%,transparent)]" />
      <main className="mx-auto max-w-6xl px-5 pb-12 pt-12 md:pt-20">
        <header className="mb-12 md:mb-16">
          <p className="eyebrow no-print mb-4 text-accent">{String(i + 1).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}</p>
          <h1 className="heading text-5xl md:text-8xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/80">{intro}</p>}
        </header>
        {children}
        <footer className="no-print mt-20 flex flex-wrap items-baseline justify-between gap-4 border-t border-hairline pt-6">
          <p className="text-sm text-dim">© {new Date().getFullYear()} {profile.shortName}</p>
          <Link href={next.href} className="heading text-2xl hover:text-signal">Next: {next.label} →</Link>
        </footer>
      </main>
    </>
  );
}
