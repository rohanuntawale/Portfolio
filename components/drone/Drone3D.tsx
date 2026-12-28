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
    const routeMat = new THREE.LineDashedMaterial({ color: 0xa39b8e, dashSize: 0.012, gapSize: 0.01, transparent: true, opacity: 0.35 });
    const route = new THREE.Line(routeGeo, routeMat);
    route.computeLineDistances();
    scene.add(route);

    const home = scenePos(0, new THREE.Vector3());
    const target = scenePos(stageStart(3), new THREE.Vector3());
    flat(new THREE.RingGeometry(0.05, 0.056, 48), 0x9dbb6a, 0.6).position.set(home.x, GROUND, home.z);
    const beacon = flat(new THREE.RingGeometry(0.04, 0.047, 48), 0xf0532d, 0.7);
    beacon.position.set(target.x, GROUND, target.z);
    flat(new THREE.CircleGeometry(0.012, 24), 0xf0532d, 0.8).position.set(target.x, GROUND, target.z);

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

  return (
    <aside
      aria-label="VanniKawachh drone"
      data-testid="drone-panel"
      className={`flex flex-col overflow-hidden border border-hairline bg-raised ${
        expanded ? "fixed inset-2 z-50 lg:inset-8 lg:flex-row" : `relative ${className}`
      }`}
    >
      <div
        ref={viewportRef}
        data-testid="drone-viewport"
        className={`relative overflow-hidden bg-ink bg-[linear-gradient(rgba(236,230,218,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(236,230,218,0.05)_1px,transparent_1px)] bg-[size:24px_24px] ${
          expanded
            ? "h-[40%] w-full shrink-0 border-b border-hairline lg:h-full lg:min-w-0 lg:flex-1 lg:border-b-0 lg:border-r"
            : "h-[260px] w-full shrink-0 border-b border-hairline lg:h-auto lg:min-h-[160px] lg:flex-1 lg:shrink"
        }`}
      >
        <p className="pointer-events-none absolute left-3 top-2.5 font-data text-xs text-dim">Fig. 1 · F450, 450 mm</p>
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
                    ? "z-10 h-5 w-5 bg-signal text-[11px] font-medium text-ink"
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
          <p className="flex h-full items-center justify-center p-4 text-center text-sm text-dim">
            3D view unavailable on this device
          </p>
        )}
      </div>

      <div
        className={`flex min-w-0 flex-col gap-2.5 px-4 py-3 ${
          expanded
            ? "min-h-0 flex-1 gap-3 overflow-y-auto p-4 lg:w-[420px] lg:flex-none lg:[&>*:first-child]:mt-auto lg:[&>*:last-child]:mb-auto"
            : "lg:min-h-0 lg:flex-initial lg:overflow-y-auto"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="heading text-2xl">VanniKawachh</h2>
            <p className={`mt-1.5 text-sm leading-snug text-dim ${expanded ? "" : "lg:[@media(max-height:820px)]:hidden"}`}>{droneSummary}</p>
          </div>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="btn btn-sm shrink-0"
          >
            {expanded ? "Close" : "Inspect"}
          </button>
        </div>

        <div className="min-h-[3.6rem] border-l-2 border-signal pl-3" data-testid="drone-part">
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
                    <span className={`block h-1 ${on ? "bg-signal" : i < telemetry.stageIndex ? "bg-signal/40" : "bg-hairline"}`} />
                    <span className={`mt-1 block truncate text-[11px] ${on ? "font-semibold text-paper" : "text-dim"}`}>{s.label}</span>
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
            <div key={k} className="min-w-0 px-2.5 py-1.5">
              <dt className="text-[11px] text-dim">{k}</dt>
              <dd className="text-sm tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="text-[13px] text-dim">
          <p aria-label="Stack">{droneStack.join(" · ")}</p>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3">
            <p>{droneRole}</p>
            <Link href="/projects#vannikawachh" className="link">
              Case study →
            </Link>
          </div>
          <p className={`mt-1 text-xs text-dim/80 ${expanded ? "" : "lg:[@media(max-height:860px)]:hidden"}`}>
            Mission replay. Validated in ArduCopter SITL.
          </p>
        </div>
      </div>
    </aside>
  );
}
