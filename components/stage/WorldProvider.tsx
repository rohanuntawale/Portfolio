"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { graphEdges, skillAreas } from "@/data/graph";
import { projects } from "@/data/projects";
import { missionStages, type DronePartId } from "@/data/vannikawachh";
import { createEdge, createNodes } from "@/lib/constellation";
import { stageStart } from "@/lib/drone-mission";
import { views as VIEWS, type View } from "@/lib/journey";
import { detectQuality, type Quality } from "@/lib/quality";
import type { World } from "./world";

export const DRONE_START = stageStart(2) + 3;

export const freshNodes = () =>
  createNodes(
    projects.map((p) => p.id),
    skillAreas.map((s) => s.id),
  );

interface WorldState {
  world: World | null;
  quality: Quality | null;
  nodeLabels: React.RefObject<(HTMLElement | null)[]>;
  droneMarkers: React.RefObject<Partial<Record<DronePartId, HTMLElement | null>>>;
  droneTime: React.RefObject<number>;
  droneActive: React.RefObject<DronePartId>;
  telemetry: React.RefObject<(t: number) => void>;
  progress: React.RefObject<HTMLDivElement | null>;
}

const Ctx = createContext<WorldState | null>(null);
export const useWorld = () => useContext(Ctx)!;

/** Lazily starts the full-screen 3D world that stays behind every page. */
export default function WorldProvider({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeLabels = useRef<(HTMLElement | null)[]>([]);
  const droneMarkers = useRef<Partial<Record<DronePartId, HTMLElement | null>>>({});
  const droneTime = useRef(DRONE_START);
  const droneActive = useRef<DronePartId>(missionStages[2].part);
  const telemetry = useRef<(t: number) => void>(() => {});
  const progress = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const route = useRef(pathname);
  const remeasure = useRef<() => void>(() => {});
  const [state, setState] = useState<{ world: World | null; quality: Quality | null }>({ world: null, quality: null });

  useEffect(() => {
    let cancelled = false;
    let world: World | null = null;
    let anchors: number[] = [];
    let lastP = -1;
    let views: View[] | null = null;
    const measure = () => {
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      if (route.current !== "/") {
        const marks = [...document.querySelectorAll<HTMLElement>("[data-view]")].filter((el) => VIEWS[el.dataset.view!]);
        views = marks.length ? marks.map((el) => VIEWS[el.dataset.view!]) : [VIEWS.night];
        anchors = marks.length
          ? marks.map((el, i) => (i === 0 ? 0 : Math.min(max, Math.max(0, el.getBoundingClientRect().top + window.scrollY - vh * 0.35))))
          : [0];
        return;
      }
      views = null;
      anchors = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el, i) => {
        if (i === 0) return 0;
        const r = el.getBoundingClientRect();
        return Math.min(max, Math.max(0, r.top + window.scrollY + r.height / 2 - vh / 2));
      });
    };
    remeasure.current = () => {
      lastP = -1;
      measure();
    };
    const ro = new ResizeObserver(() => {
      measure();
      world?.remeasure();
    });
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => world?.setStill(mq.matches);
    mq.addEventListener("change", onMotion);

    const boot = async () => {
      const quality = detectQuality();
      if (quality === "none") return setState({ world: null, quality });
      try {
        const { World } = await import("./world");
        if (cancelled || !canvasRef.current) return;
        measure();
        const nodes = freshNodes();
        const idx = new Map(nodes.map((n, i) => [n.id, i]));
        const edges = graphEdges.map(([a, b]) => createEdge(nodes, idx.get(a)!, idx.get(b)!));
        world = new World(canvasRef.current, quality, mq.matches, nodes, edges, {
          anchors: () => anchors,
          views: () => views,
          nodeLabels: () => nodeLabels.current,
          droneTime,
          droneActive,
          droneMarkers: () => droneMarkers.current,
          onTelemetry: (t) => telemetry.current(t),
          onStop: (f) => {
            const p = Math.round((f / Math.max(1, anchors.length - 1)) * 1000) / 1000;
            if (p !== lastP && progress.current && route.current === "/") {
              lastP = p;
              progress.current.style.transform = `scaleX(${p})`;
            }
          },
        });
        ro.observe(document.body);
        document.fonts?.ready.then(() => world?.remeasure());
        setState({ world, quality });
      } catch {
        if (!cancelled) setState({ world: null, quality: "none" });
      }
    };
    const id = window.setTimeout(boot, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
      ro.disconnect();
      mq.removeEventListener("change", onMotion);
      world?.dispose();
      world = null;
    };
  }, []);

  useEffect(() => {
    if (route.current === pathname) return;
    route.current = pathname;
    remeasure.current();
    state.world?.travel();
    const id = requestAnimationFrame(() => {
      remeasure.current();
      state.world?.remeasure();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, state.world]);

  const value = useMemo(
    () => ({ ...state, nodeLabels, droneMarkers, droneTime, droneActive, telemetry, progress }),
    [state],
  );

  return (
    <Ctx.Provider value={value}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-testid="world"
        data-quality={state.quality ?? "pending"}
        className={`no-print pointer-events-none fixed inset-0 z-0 h-full w-full ${state.quality === "none" ? "bg-[linear-gradient(180deg,#2b2a6b,#171a36_60%,#0e1024)]" : "bg-[linear-gradient(180deg,#2b2a6b,#ff8a5c_70%,#1b3a6b)]"}`}
      />
      <div className="relative z-10">{children}</div>
    </Ctx.Provider>
  );
}
