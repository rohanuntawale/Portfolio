"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { profile } from "@/data/profile";
import { useStage } from "@/components/stage/StageProvider";
import type { PortraitScene } from "@/components/stage/portrait-scene";

const SRC = "/portrait/rohan.webp";

export default function DriverCard({ className = "" }: { className?: string }) {
  const { stage, still } = useStage();
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PortraitScene | null>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const overlayRef = useRef<HTMLDListElement>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !stage) return;
    let cancelled = false;
    Promise.all([import("@/components/stage/portrait-scene"), document.fonts?.ready]).then(([{ createPortraitScene }]) => {
      if (cancelled) return;
      sceneRef.current = createPortraitScene(stage, host, SRC, () => setReady(true), (box) => {
        const o = overlayRef.current;
        if (!o) return;
        o.style.left = `${box.left + 10}px`;
        o.style.width = `${box.width - 20}px`;
        o.style.bottom = `${box.bottom + 10}px`;
        o.style.right = "auto";
      });
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      setReady(false);
    };
  }, [stage]);

  const rows: [string, string][] = [
    ["Role", profile.role],
    ["Base", profile.base],
    ["Class of", String(profile.gradYear)],
  ];

  return (
    <div
      ref={hostRef}
      data-testid="driver-card"
      data-ready={ready}
      tabIndex={0}
      role="group"
      aria-label={`Portrait of ${profile.shortName}, ${profile.role} based in ${profile.base}, graduating ${profile.gradYear}`}
      onPointerEnter={(e) => {
        rectRef.current = e.currentTarget.getBoundingClientRect();
        if (e.pointerType === "mouse") setShown(true);
      }}
      onPointerMove={(e) => {
        const r = rectRef.current;
        if (!r || still || e.pointerType !== "mouse") return;
        sceneRef.current?.tilt(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={(e) => {
        sceneRef.current?.tilt(0, 0);
        if (e.pointerType === "mouse") setShown(false);
      }}
      onClick={(e) => {
        if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") setShown((v) => !v);
      }}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setShown(true)}
      onBlur={() => setShown(false)}
      className={`relative overflow-hidden ${className}`}
    >
      {!ready && (
        <div className="absolute bottom-0 left-0 aspect-[3/3.9] h-full max-w-full overflow-hidden border-l-[8px] border-signal bg-raised">
          <span className="heading absolute left-4 top-3 text-6xl">44</span>
          <Image
            src={SRC}
            alt=""
            width={720}
            height={858}
            priority
            unoptimized
            className="absolute bottom-2 left-1/2 h-[84%] w-auto max-w-none -translate-x-1/2"
          />
        </div>
      )}
      <dl
        aria-hidden="true"
        ref={overlayRef}
        data-testid="lap-timing"
        className={`pointer-events-none absolute inset-x-3 bottom-3 border border-timing bg-ink font-data text-xs transition-opacity duration-150 ${
          shown ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="flex justify-between bg-timing px-2.5 py-1 font-semibold uppercase text-ink">
          <span>Lap timing</span>
          <span>#44</span>
        </div>
        {rows.map(([k, v], i) => (
          <div key={k} className="flex justify-between gap-3 border-t border-hairline px-2.5 py-1.5">
            <dt className="text-dim">
              S{i + 1} {k}
            </dt>
            <dd className="text-paper">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
