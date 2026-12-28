"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useStage } from "@/components/stage/StageProvider";
import {
  droneParts,
  droneRole,
  droneStack,
  droneSummary,
  missionStages,
  type DronePartId,
} from "@/data/vannikawachh";
import { sampleMission, stageStart } from "@/lib/drone-mission";

const START_TIME = stageStart(2) + 3;

interface Telemetry {
  stageIndex: number;
  altitude: number;
  speed: number;
  battery: number;
}

function readTelemetry(t: number): Telemetry {
  const s = sampleMission(t);
  return {
    stageIndex: s.stageIndex,
    altitude: Math.round(s.altitudeM * 10) / 10,
    speed: Math.round(s.speedMs * 10) / 10,
    battery: s.batteryPct,
  };
}

export default function Drone3D({
  className = "",
  expanded,
  setExpanded,
}: {
  className?: string;
  expanded: boolean;
  setExpanded: (v: boolean) => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Partial<Record<DronePartId, HTMLButtonElement | null>>>({});
  const timeRef = useRef(START_TIME);
  const activeRef = useRef<DronePartId>(missionStages[2].part);
  const redrawRef = useRef<() => void>(() => {});
  const toggleRef = useRef<HTMLButtonElement>(null);

  const { stage: stage3d, quality } = useStage();
  const webgl = quality !== "none";
  const [telemetry, setTelemetry] = useState(() => readTelemetry(START_TIME));
  const [picked, setPicked] = useState<DronePartId | null>(null);

  const stage = missionStages[telemetry.stageIndex];
  const activeId = picked ?? stage.part;
  const activeIndex = droneParts.findIndex((p) => p.id === activeId);
  const active = droneParts[activeIndex];

  useEffect(() => {
    activeRef.current = activeId;
    redrawRef.current();
  }, [activeId]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, setExpanded]);

  useEffect(() => {
    const host = viewportRef.current;
    if (!host || !stage3d) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    let timer = 0;
    import("@/components/drone/drone-scene").then(({ createDroneScene }) => {
      // Build after the circuit and portrait so startup work is spread out.
      timer = window.setTimeout(() => {
        if (cancelled) return;
        dispose = createDroneScene(stage3d, host, {
          time: timeRef,
          active: activeRef,
          markers: markerRefs,
          onTelemetry: (t) => setTelemetry(readTelemetry(t)),
        });
        redrawRef.current = () => stage3d.invalidate();
      }, 300);
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      redrawRef.current = () => {};
      dispose?.();
    };
  }, [stage3d]);

  const goToStage = (i: number) => {
    timeRef.current = stageStart(i) + missionStages[i].duration * 0.4;
    setTelemetry(readTelemetry(timeRef.current));
    setPicked(null);
    redrawRef.current();
  };

  const togglePart = (id: DronePartId) => setPicked((cur) => (cur === id ? null : id));

  return (
    <aside
      aria-label="VanniKawachh drone"
      data-testid="drone-panel"
      className={`relative flex flex-col overflow-hidden border border-hairline ${
        expanded ? "h-[calc(100dvh-1rem)] lg:flex-row" : `md:flex-row ${className}`
      }`}
    >
      <div
        ref={viewportRef}
        data-testid="drone-viewport"
        className={`relative overflow-hidden ${
          expanded
            ? "h-[40%] w-full shrink-0 border-b border-hairline lg:h-full lg:min-w-0 lg:flex-1 lg:border-b-0 lg:border-r"
            : "h-[240px] w-full shrink-0 border-b border-hairline md:h-auto md:min-h-[220px] md:w-[44%] md:border-b-0 md:border-r"
        }`}
      >
        <p className="pointer-events-none absolute left-3 top-2.5 flex items-center gap-2 font-data text-[11px] uppercase tracking-wider text-dim">
          <span aria-hidden="true" className="h-2 w-2 bg-signal" />
          Trackside cam · F450
        </p>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-3 font-data text-[11px] text-dim">
          S{telemetry.stageIndex + 1}/{missionStages.length}
        </span>
        {webgl ? (
          droneParts.map((p, i) => {
            const on = p.id === activeId;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  markerRefs.current[p.id] = el;
                }}
                type="button"
                onClick={() => togglePart(p.id)}
                aria-label={`${p.name}: ${p.role}`}
                aria-pressed={picked === p.id}
                title={p.name}
                style={{ visibility: "hidden" }}
                className={`group absolute left-0 top-0 flex items-center justify-center font-data leading-none ${
                  on
                    ? "z-10 h-5 w-5 bg-signal text-[11px] font-semibold text-ink"
                    : expanded
                      ? "h-4 w-4 border border-paper/70 bg-ink text-[10px] text-paper hover:border-signal hover:text-signal"
                      : "h-2 w-2 border border-ink bg-paper/80 text-[0px] before:absolute before:-inset-1.5 hover:bg-signal"
                }`}
              >
                {i + 1}
                {on && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 whitespace-nowrap border border-signal bg-ink px-1.5 py-1 text-[11px] text-paper group-data-[side=left]:left-auto group-data-[side=left]:right-1/2 group-data-[below=true]:bottom-auto group-data-[below=true]:top-full group-data-[below=true]:mt-1.5"
                  >
                    {p.name}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <p className="flex h-full items-center justify-center bg-ink p-4 text-center text-sm text-dim">
            3D view unavailable on this device
          </p>
        )}
      </div>

      <div
        className={`flex min-w-0 flex-1 flex-col gap-2 bg-raised px-4 py-3 ${
          expanded
            ? "min-h-0 gap-3 overflow-y-auto p-4 lg:w-[420px] lg:flex-none lg:[&>*:first-child]:mt-auto lg:[&>*:last-child]:mb-auto"
            : "md:min-h-0 md:overflow-y-auto"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="heading text-2xl">VanniKawachh</h2>
            {expanded && <p className="mt-1.5 text-sm leading-snug text-dim">{droneSummary}</p>}
          </div>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="btn btn-sm shrink-0"
          >
            {expanded ? "Close" : "Inspect"}
          </button>
        </div>

        <div className="min-h-[3.4rem] border-l-2 border-signal pl-3" data-testid="drone-part">
          <p className="text-sm font-semibold">
            <span className="font-data text-signal">{activeIndex + 1}</span> {active.name}
          </p>
          <p className="mt-0.5 text-sm leading-snug text-paper/80">{active.role}</p>
        </div>

        {expanded && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Drone parts">
            {droneParts.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => togglePart(p.id)}
                  aria-pressed={picked === p.id}
                  className={`btn btn-sm ${p.id === activeId ? "border-signal" : ""}`}
                >
                  {i + 1}. {p.name}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div>
          <ol className="flex gap-1" aria-label="Mission stages">
            {missionStages.map((s, i) => {
              const on = i === telemetry.stageIndex;
              const done = i < telemetry.stageIndex;
              return (
                <li key={s.id} className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => goToStage(i)}
                    aria-current={on ? "step" : undefined}
                    aria-label={`Mission stage: ${s.label}`}
                    title={s.label}
                    className="block w-full py-1 text-left"
                  >
                    <span className={`block h-1.5 ${on ? "bg-timing" : done ? "bg-paper/60" : "bg-hairline"}`} />
                    <span className={`mt-1 block truncate font-data text-[10px] ${on ? "font-semibold text-paper" : "text-dim"}`}>
                      S{i + 1} <span className="hidden font-body text-[11px] sm:inline">{s.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="min-h-[2.7em] text-[13px] leading-snug text-dim">
            <span className="font-data text-xs text-paper">{stage.id}</span> {stage.detail}
          </p>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-hairline border border-hairline bg-ink font-data">
          {[
            ["Altitude", `${telemetry.altitude.toFixed(1)} m`],
            ["Speed", `${telemetry.speed.toFixed(1)} m/s`],
            ["Battery", `${telemetry.battery}%`],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0 px-2.5 py-1">
              <dt className="text-[10px] uppercase text-dim">{k}</dt>
              <dd className="text-sm tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="text-[13px] text-dim">
          {expanded && <p aria-label="Stack">{droneStack.join(" · ")}</p>}
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <p>{droneRole}</p>
            <Link href="/projects#vannikawachh" className="link">
              Case study →
            </Link>
          </div>
          {expanded && <p className="mt-1 text-xs text-dim/80">Mission replay. Validated in ArduCopter SITL.</p>}
        </div>
      </div>
    </aside>
  );
}
