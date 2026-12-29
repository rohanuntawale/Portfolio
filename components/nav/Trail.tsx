"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A vertical path that fills in as the reader scrolls down it. */
export default function Trail({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const bar = fill.current;
    if (!el || !bar) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bar.style.transform = "scaleY(1)";
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      bar.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <div ref={ref} className="relative">
      <span aria-hidden="true" className="absolute bottom-0 left-3 top-0 w-0.5 -translate-x-1/2 rounded-full bg-paper/15 md:left-1/2">
        <span ref={fill} className="absolute inset-0 origin-top rounded-full bg-[linear-gradient(180deg,#ff7a59,#ffc857,#5ee0c8,#b48cff)]" style={{ transform: "scaleY(0)" }} />
      </span>
      {children}
    </div>
  );
}
