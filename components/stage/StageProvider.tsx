"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { detectQuality, type Quality } from "@/lib/quality";
import type { Stage } from "./stage";

interface StageState {
  stage: Stage | null;
  quality: Quality | null;
  still: boolean;
}

const Ctx = createContext<StageState>({ stage: null, quality: null, still: false });

export const useStage = () => useContext(Ctx);

/** Lazily starts the shared 3D stage after the page has painted. */
export default function StageProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<StageState>({ stage: null, quality: null, still: false });

  useEffect(() => {
    let cancelled = false;
    let stage: Stage | null = null;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => {
      stage?.setStill(mq.matches);
      setState((s) => ({ ...s, still: mq.matches }));
    };
    mq.addEventListener("change", onMotion);

    const boot = async () => {
      const quality = detectQuality();
      if (quality === "none") {
        setState({ stage: null, quality, still: mq.matches });
        return;
      }
      try {
        const { Stage } = await import("./stage");
        if (cancelled || !canvasRef.current) return;
        stage = new Stage(canvasRef.current, quality, mq.matches);
        setState({ stage, quality, still: mq.matches });
      } catch {
        if (!cancelled) setState({ stage: null, quality: "none", still: mq.matches });
      }
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(boot, { timeout: 400 })
      : window.setTimeout(boot, 50);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      mq.removeEventListener("change", onMotion);
      stage?.dispose();
    };
  }, []);

  return (
    <Ctx.Provider value={state}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-testid="stage"
        data-quality={state.quality ?? "pending"}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />
      <div className="relative z-10">{children}</div>
    </Ctx.Provider>
  );
}
