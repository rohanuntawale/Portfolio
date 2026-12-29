"use client";

import { useInView, useReducedMotion } from "@/lib/hooks";

/** Frame shared by every project demo. Children receive whether animation should run. */
export default function DemoFrame({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: (state: { inView: boolean; reduced: boolean }) => React.ReactNode;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  const reduced = useReducedMotion();
  return (
    <figure ref={ref} className="@container panel overflow-hidden" data-demo={index}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-b border-hairline bg-ink px-4 py-2.5 text-sm">
        <span className="font-semibold">
          <span className="mr-2 font-data text-xs font-semibold uppercase" style={{ color: "var(--tint, var(--color-signal))" }}>Demo {index}</span>
          {title}
        </span>
        <span className="font-data text-[11px] uppercase tracking-wider text-dim">Illustration</span>
      </figcaption>
      <div className="p-4">{children({ inView, reduced })}</div>
    </figure>
  );
}
