"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/lib/game-context";

/** Mark a section of the brain as visited (drives the Cartographer unlock). */
export function useVisit(pageId: string): void {
  const { markVisited } = useGame();
  useEffect(() => {
    markVisited(pageId);
  }, [markVisited, pageId]);
}

/** True when the user prefers reduced motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
