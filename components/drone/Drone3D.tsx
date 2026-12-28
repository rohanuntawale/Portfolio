"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildDroneModel } from "@/components/drone/drone-model";
import {
  droneParts,
  droneRole,
  droneStack,
  droneSummary,
  missionStages,
  type DronePartId,
} from "@/data/vannikawachh";
import { MISSION_LENGTH, sampleMission, stageStart } from "@/lib/drone-mission";
import { useReducedMotion } from "@/lib/hooks";

const START_TIME = stageStart(2) + 3;
const SPREAD = 0.18;
const GROUND = -0.2;
const LIFT = 0.12;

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

function scenePos(t: number, out: THREE.Vector3) {
  const s = sampleMission(t);
  return out.set(s.x * SPREAD, GROUND + 0.095 + s.y * LIFT, s.z * SPREAD);
}

export default function Drone3D({ className = "" }: { className?: string }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<Partial<Record<DronePartId, HTMLButtonElement | null>>>({});
  const timeRef = useRef(START_TIME);
  const activeRef = useRef<DronePartId>(missionStages[2].part);
  const redrawRef = useRef<() => void>(() => {});
  const toggleRef = useRef<HTMLButtonElement>(null);

  const reduced = useReducedMotion();
  const [telemetry, setTelemetry] = useState(() => readTelemetry(START_TIME));
  const [picked, setPicked] = useState<DronePartId | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [webgl, setWebgl] = useState(true);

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
  }, [expanded]);

  useEffect(() => {
    const host = viewportRef.current;
    if (!host) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setWebgl(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.className = "pointer-events-none absolute inset-0 h-full w-full";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.8;

    const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
    key.position.set(1, 2, 1.5);
    const rim = new THREE.DirectionalLight(0x5fd4f4, 1.8);
    rim.position.set(-1.5, 0.8, -1.5);
    const fill = new THREE.HemisphereLight(0xcfe3ff, 0x1a1f2e, 0.8);
    scene.add(key, rim, fill);

    const model = buildDroneModel();
    const craft = new THREE.Group();
    craft.rotation.order = "YXZ";
    craft.add(model.group);
    scene.add(craft);

    // Mission route drawn on the ground, with home and incident markers.
    const extras: THREE.Mesh[] = [];
    const flat = (geo: THREE.BufferGeometry, color: number, opacity: number) => {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = GROUND;
      scene.add(m);
      extras.push(m);
      return m;
    };
    const routePts: THREE.Vector3[] = [];
    for (let t = stageStart(2); t <= stageStart(5); t += 0.25) {
      const p = scenePos(t, new THREE.Vector3());
      p.y = GROUND;
      routePts.push(p);
    }
    const routeGeo = new THREE.BufferGeometry().setFromPoints(routePts);
    const routeMat = new THREE.LineDashedMaterial({ color: 0x5fd4f4, dashSize: 0.012, gapSize: 0.01, transparent: true, opacity: 0.35 });
    const route = new THREE.Line(routeGeo, routeMat);
    route.computeLineDistances();
    scene.add(route);

    const home = scenePos(0, new THREE.Vector3());
    const target = scenePos(stageStart(3), new THREE.Vector3());
    flat(new THREE.RingGeometry(0.05, 0.056, 48), 0x6ee7b7, 0.5).position.set(home.x, GROUND, home.z);
    const beacon = flat(new THREE.RingGeometry(0.04, 0.047, 48), 0xf5b85f, 0.6);
    beacon.position.set(target.x, GROUND, target.z);
    flat(new THREE.CircleGeometry(0.012, 24), 0xf5b85f, 0.7).position.set(target.x, GROUND, target.z);

    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 64;
    const g = shadowCanvas.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(0,0,0,0.6)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);

    // Bounding box of the whole flight, used to frame the camera.
    const bounds = new THREE.Box3();
    const tmp = new THREE.Vector3();
    const corners: THREE.Vector3[] = [];
    for (let t = 0; t < MISSION_LENGTH; t += 0.5) {
      scenePos(t, tmp);
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        corners.push(new THREE.Vector3(tmp.x + Math.cos(ang) * 0.35, tmp.y + 0.05, tmp.z + Math.sin(ang) * 0.35));
      }
      corners.push(new THREE.Vector3(tmp.x, tmp.y + 0.14, tmp.z), new THREE.Vector3(tmp.x, tmp.y - 0.1, tmp.z));
    }
    bounds.setFromPoints(corners);
    const center = bounds.getCenter(new THREE.Vector3());

    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
    const viewDir = new THREE.Vector3(0, 0.42, 1).normalize();
    let w = 1;
    let h = 1;
    const projected = new THREE.Vector3();

    const render = (dt: number) => {
      const t = timeRef.current;
      const s = sampleMission(t);
      const air = still ? 0 : Math.min(1, s.y * 3);
      scenePos(t, craft.position);
      craft.position.y += Math.sin(t * 2.1) * 0.006 * air;
      const sway = Math.sin(t * 1.3) * 0.025 * air;
      craft.rotation.set(s.pitch + sway, s.yaw, s.roll + sway * 0.6);
      shadow.position.set(craft.position.x, GROUND + 0.001, craft.position.z);
      shadowMat.opacity = 0.9 - s.y * 0.5;
      const pulse = still ? 0.5 : (t * 0.8) % 1;
      beacon.scale.setScalar(1 + pulse * 0.8);
      (beacon.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - pulse);

      model.spin(dt, s.throttle);
      model.setRecording(s.stage.id === "HOVERING", still ? 0.2 : t);
      model.highlight(activeRef.current);
      renderer.render(scene, camera);

      for (const part of droneParts) {
        const el = markerRefs.current[part.id];
        if (!el) continue;
        model.anchors[part.id].getWorldPosition(projected).project(camera);
        const x = (projected.x * 0.5 + 0.5) * w;
        const y = (-projected.y * 0.5 + 0.5) * h;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        el.style.visibility = "visible";
        el.dataset.side = x > w * 0.55 ? "left" : "right";
        el.dataset.below = y < 40 ? "true" : "false";
      }
    };

    const resize = () => {
      w = Math.max(1, host.clientWidth);
      h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Pull the camera back until the flight bounds fit the viewport.
      let dist = 0.8;
      for (let i = 0; i < 40; i++) {
        camera.position.copy(center).addScaledVector(viewDir, dist);
        camera.lookAt(center);
        camera.updateMatrixWorld();
        let worst = 0;
        for (const c of corners) {
          projected.copy(c).project(camera);
          worst = Math.max(worst, Math.abs(projected.x), Math.abs(projected.y));
        }
        if (worst <= 0.95) break;
        dist *= 1 + (worst - 0.95) * 0.6 + 0.005;
      }
      render(0);
    };

    redrawRef.current = () => render(0);
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      timeRef.current += dt;
      render(dt);
      if (now - lastUi > 200) {
        lastUi = now;
        setTelemetry(readTelemetry(timeRef.current));
      }
      raf = requestAnimationFrame(tick);
    };
    if (!still) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      redrawRef.current = () => {};
      model.dispose();
      for (const m of extras) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
      routeGeo.dispose();
      routeMat.dispose();
      shadow.geometry.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      env.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced]);

  const goToStage = (i: number) => {
    timeRef.current = stageStart(i) + missionStages[i].duration * 0.4;
    setTelemetry(readTelemetry(timeRef.current));
    setPicked(null);
    redrawRef.current();
  };

  const togglePart = (id: DronePartId) => setPicked((cur) => (cur === id ? null : id));
  const full = (shown: string) => (expanded ? shown : `hidden lg:${shown}`);

  return (
    <aside
      aria-label="VanniKawachh drone"
      data-testid="drone-panel"
      className={`flex overflow-hidden rounded-2xl border border-hairline/80 backdrop-blur-md ${
        expanded
          ? "fixed inset-2 z-40 flex-col bg-ink/95 lg:inset-8 lg:flex-row"
          : `relative flex-row bg-ink/60 lg:flex-col ${className}`
      }`}
    >
      <div
        ref={viewportRef}
        data-testid="drone-viewport"
        className={`relative overflow-hidden bg-[radial-gradient(50%_50%_at_50%_50%,rgba(95,212,244,0.14),transparent)] ${
          expanded
            ? "h-[40%] w-full shrink-0 lg:h-full lg:min-w-0 lg:flex-1"
            : "w-[48%] shrink-0 lg:min-h-[150px] lg:w-full lg:flex-1 lg:shrink"
        }`}
      >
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
                className={`group absolute left-0 top-0 items-center justify-center rounded-full font-data leading-none ${
                  on
                    ? "z-10 flex h-[18px] w-[18px] bg-node-cyan text-[10px] text-ink shadow-[0_0_12px_rgba(95,212,244,0.8)]"
                    : expanded
                        ? "flex h-4 w-4 border border-paper/60 bg-ink/85 text-[9px] text-paper/90 hover:border-node-cyan hover:text-node-cyan"
                        : "hidden h-2 w-2 border border-ink/80 bg-paper/70 text-[0px] before:absolute before:-inset-1.5 hover:bg-node-cyan lg:flex"
                }`}
              >
                {i + 1}
                {on && (
                  <span
                    aria-hidden="true"
                    className={`${expanded ? "block" : "hidden lg:block"} pointer-events-none absolute bottom-full left-1/2 mb-1.5 whitespace-nowrap rounded border border-node-cyan/30 bg-ink/85 px-1.5 py-1 text-[10px] text-node-cyan group-data-[side=left]:left-auto group-data-[side=left]:right-1/2 group-data-[below=true]:bottom-auto group-data-[below=true]:top-full group-data-[below=true]:mt-1.5`}
                  >
                    {p.name}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <p className="flex h-full items-center justify-center p-4 text-center font-data text-[11px] text-dim">
            3D view unavailable on this device
          </p>
        )}
      </div>

      <div
        className={`flex min-w-0 flex-col gap-1 p-2.5 lg:gap-1.5 lg:px-4 lg:py-3 ${
          expanded
            ? "min-h-0 flex-1 gap-3 overflow-y-auto p-4 lg:w-[400px] lg:flex-none lg:[&>*:first-child]:mt-auto lg:[&>*:last-child]:mb-auto"
            : "flex-1 justify-center lg:min-h-0 lg:flex-initial lg:justify-start lg:overflow-y-auto"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate font-display text-[15px] italic leading-tight text-paper lg:text-xl">VanniKawachh</h2>
            <p className={`mt-1 font-body text-[13px] leading-snug text-dim ${expanded ? "block" : "hidden lg:[@media(min-height:860px)]:block"}`}>{droneSummary}</p>
          </div>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className={`shrink-0 rounded border border-hairline bg-ink/70 px-2 py-1 font-data text-[10px] text-dim hover:border-node-cyan/60 hover:text-node-cyan ${expanded ? "" : "absolute left-1.5 top-1.5 z-20 lg:static"}`}
          >
            {expanded ? "close" : "inspect"}
          </button>
        </div>

        <div className="min-h-[3.2rem] lg:min-h-[3.4rem]" data-testid="drone-part">
          <p className="font-data text-[10px] text-node-cyan lg:text-[11px]">
            {activeIndex + 1}. {active.name}
          </p>
          <p className={`mt-0.5 font-body text-[11.5px] leading-snug text-paper/80 lg:text-[13px] ${expanded ? "" : "line-clamp-3 lg:line-clamp-none"}`}>
            {active.role}
          </p>
        </div>

        {expanded && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Drone parts">
            {droneParts.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => togglePart(p.id)}
                  aria-pressed={picked === p.id}
                  className={`rounded border px-2 py-1 font-data text-[10px] ${
                    p.id === activeId ? "border-node-cyan bg-node-cyan/10 text-node-cyan" : "border-hairline text-dim"
                  }`}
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
                    <span className={`block h-1 rounded-full ${on ? "bg-node-cyan" : i < telemetry.stageIndex ? "bg-node-cyan/35" : "bg-hairline"}`} />
                    <span className={`mt-1 truncate font-data text-[9px] ${full("block")} ${on ? "text-node-cyan" : "text-dim"}`}>
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {!expanded && <p className="font-data text-[10px] text-node-cyan lg:hidden">{stage.label}</p>}
          <p className={`min-h-[2.7em] font-body text-[12px] leading-snug text-dim ${expanded ? "block" : "hidden lg:block"}`}>
            <span className="font-data text-[10px] text-paper/80">{stage.id}</span> · {stage.detail}
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-1 border-y border-hairline/70 py-1 font-data">
          {[
            ["ALT", `${telemetry.altitude.toFixed(1)}m`],
            ["SPEED", `${telemetry.speed.toFixed(1)}m/s`],
            ["BATTERY", `${telemetry.battery}%`],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-[8px] tracking-[0.12em] text-dim">{k}</dt>
              <dd className="text-[10.5px] tabular-nums text-paper lg:text-[12px]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className={full("block")}>
          <ul className="flex flex-wrap gap-1" aria-label="Stack">
            {droneStack.map((s) => (
              <li key={s} className="border border-hairline px-1.5 py-0.5 font-data text-[9px] text-dim">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
            <p className="font-body text-[12px] italic text-dim">{droneRole}</p>
            <Link href="/projects#vannikawachh" className="font-data text-[10px] text-node-cyan hover:underline">
              project →
            </Link>
          </div>
          <p className={`mt-1 font-data text-[8px] tracking-[0.12em] text-dim/70 ${expanded ? "" : "lg:[@media(max-height:859px)]:hidden"}`}>
            MISSION REPLAY · VALIDATED IN ARDUCOPTER SITL
          </p>
        </div>
      </div>
    </aside>
  );
}
