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
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-10 md:pt-16">
      <header className="mb-10 md:mb-14">
        <h1 className="heading text-5xl md:text-7xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-dim">{intro}</p>}
      </header>
      {children}
      <footer className="no-print mt-20 flex flex-wrap items-baseline justify-between gap-4 border-t border-hairline pt-6">
        <p className="text-sm text-dim">
          © {new Date().getFullYear()} {profile.shortName}
        </p>
        <Link href={next.href} className="text-lg font-semibold hover:text-signal">
          Next: {next.label} →
        </Link>
      </footer>
    </main>
  );
}
