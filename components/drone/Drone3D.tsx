"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { DRONE_START, useWorld } from "@/components/stage/WorldProvider";
import { droneParts, missionStages, type DronePartId } from "@/data/vannikawachh";
import { sampleMission, stageStart } from "@/lib/drone-mission";

function readTelemetry(t: number) {
  const s = sampleMission(t);
  return {
    stageIndex: s.stageIndex,
    altitude: Math.round(s.altitudeM * 10) / 10,
    speed: Math.round(s.speedMs * 10) / 10,
    battery: s.batteryPct,
  };
}

export default function Drone3D() {
  const { world, quality, droneMarkers, droneTime, droneActive, telemetry: onTelemetry } = useWorld();
  const [telemetry, setTelemetry] = useState(() => readTelemetry(DRONE_START));
  const [picked, setPicked] = useState<DronePartId | null>(null);
  const [expanded, setExpanded] = useState(false);

  const stage = missionStages[telemetry.stageIndex];
  const activeId = picked ?? stage.part;
  const activeIndex = droneParts.findIndex((p) => p.id === activeId);
  const active = droneParts[activeIndex];

  useEffect(() => {
    onTelemetry.current = (t) => setTelemetry(readTelemetry(t));
    return () => {
      onTelemetry.current = () => {};
    };
  }, [onTelemetry]);

  useEffect(() => {
    droneActive.current = activeId;
    world?.invalidate();
  }, [activeId, droneActive, world]);

  const goToStage = (i: number) => {
    droneTime.current = stageStart(i) + missionStages[i].duration * 0.4;
    setTelemetry(readTelemetry(droneTime.current));
    setPicked(null);
    world?.invalidate();
  };
  const togglePart = (id: DronePartId) => setPicked((cur) => (cur === id ? null : id));

  return (
    <>
        {world && quality !== "none" && createPortal(
          <div data-testid="drone-viewport" className="pointer-events-none fixed inset-0 z-10">
            {droneParts.map((p, i) => {
              const on = p.id === activeId;
              return (
                <div
                  key={p.id}
                  ref={(el) => {
                    droneMarkers.current[p.id] = el;
                  }}
                  data-show="off"
                  className="group absolute left-0 top-0 transition-opacity duration-200 will-change-transform data-[show=off]:invisible data-[show=off]:opacity-0"
                >
                  <button
                    type="button"
                    onClick={() => togglePart(p.id)}
                    aria-label={`${p.name}: ${p.role}`}
                    aria-pressed={picked === p.id}
                    title={p.name}
                    className={`pointer-events-auto flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-data leading-none ${
                      on
                        ? "h-6 w-6 bg-signal text-[11px] font-bold text-ink"
                        : expanded
                          ? "h-5 w-5 border border-paper bg-ink text-[10px] text-paper hover:border-signal"
                          : "h-2.5 w-2.5 border border-ink bg-paper text-[0px] before:absolute before:-inset-2 hover:bg-signal"
                    }`}
                  >
                    {i + 1}
                    {on && (
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] text-paper">
                        {p.name}
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}

        <div data-testid="drone-panel" className="relative z-20 mt-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-accent">Flight deck</p>
            <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} className="btn btn-sm shrink-0">
              {expanded ? "Close" : "Inspect"}
            </button>
          </div>
          <div className="min-h-[3.6rem] border-l-2 border-signal pl-3" data-testid="drone-part">
            <p className="text-sm font-bold">
              <span className="font-data text-signal">{activeIndex + 1}</span> {active.name}
            </p>
            <p className="mt-0.5 text-sm leading-snug text-paper/80">{active.role}</p>
          </div>

          {expanded && (
            <ul className="flex gap-1.5 overflow-x-auto pb-1 wide:flex-wrap wide:overflow-visible wide:pb-0" aria-label="Drone parts">
              {droneParts.map((p, i) => (
                <li key={p.id} className="shrink-0">
                  <button type="button" onClick={() => togglePart(p.id)} aria-pressed={picked === p.id} className={`btn btn-sm whitespace-nowrap ${p.id === activeId ? "border-signal" : ""}`}>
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
                return (
                  <li key={s.id} className="min-w-0 flex-1">
                    <button type="button" onClick={() => goToStage(i)} aria-current={on ? "step" : undefined} aria-label={`Mission stage: ${s.label}`} title={s.label} className="block w-full py-1 text-left">
                      <span className={`block h-1.5 rounded-full ${on ? "bg-signal" : i < telemetry.stageIndex ? "bg-accent/70" : "bg-hairline"}`} />
                      <span className={`mt-1 block truncate text-[10px] ${on ? "font-bold text-paper" : "text-dim"}`}>{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="hidden min-h-[2.7em] text-[13px] leading-snug text-dim wide:block">
              <span className="font-data text-xs text-paper">{stage.id}</span> {stage.detail}
            </p>
          </div>

          <dl className="grid grid-cols-3 divide-x divide-hairline rounded-xl border border-hairline bg-ink font-data">
            {[
              ["Altitude", `${telemetry.altitude.toFixed(1)} m`],
              ["Speed", `${telemetry.speed.toFixed(1)} m/s`],
              ["Battery", `${telemetry.battery}%`],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0 px-2.5 py-1.5">
                <dt className="text-[10px] uppercase text-dim">{k}</dt>
                <dd className="text-sm tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>

          {expanded && <p className="text-xs text-dim">This is a replay of the mission. The full sequence was checked in ArduCopter SITL, a software simulation of the copter firmware.</p>}
        </div>
    </>
  );
}
