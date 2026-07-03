"use client";

import Link from "next/link";
import { useGame } from "@/lib/game-context";

export default function WikiLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const { unlock } = useGame();
  return (
    <Link
      href={href}
      className="wikilink font-data text-[0.92em]"
      onClick={() => unlock("linker")}
    >
      <span className="brackets">[[</span>
      {children}
      <span className="brackets">]]</span>
    </Link>
  );
}
