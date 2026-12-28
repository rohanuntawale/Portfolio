import { missionStages, type MissionStage } from "@/data/vannikawachh";

export const MISSION_LENGTH = missionStages.reduce((sum, s) => sum + s.duration, 0);

const CRUISE_ALT_M = 15;
const CRUISE_SPEED_MS = 8;

export interface MissionSample {
  stageIndex: number;
  stage: MissionStage;
  /** 0–1 progress through the current stage. */
  progress: number;
  /** Scene position, roughly within ±1 on x and z and 0–1 on y. */
  x: number;
  y: number;
  z: number;
  /** Heading in radians; 0 faces +z. */
  yaw: number;
  pitch: number;
  roll: number;
  /** 0–1 rotor speed. */
  throttle: number;
  altitudeM: number;
  speedMs: number;
  batteryPct: number;
}

const HOME = { x: -0.55, z: 0.25 };
const TARGET = { x: 0.55, z: -0.3 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

function stageAt(time: number) {
  let t = ((time % MISSION_LENGTH) + MISSION_LENGTH) % MISSION_LENGTH;
  for (let i = 0; i < missionStages.length; i++) {
    const d = missionStages[i].duration;
    if (t < d) return { index: i, progress: t / d };
    t -= d;
  }
  return { index: missionStages.length - 1, progress: 1 };
}

export function stageStart(index: number): number {
  return missionStages.slice(0, index).reduce((sum, s) => sum + s.duration, 0);
}

function position(time: number) {
  const { index, progress: p } = stageAt(time);
  const id = missionStages[index].id;
  let x = HOME.x;
  let z = HOME.z;
  let y = 0;

  if (id === "TAKEOFF") {
    y = ease(p);
  } else if (id === "ENROUTE" || id === "RTL") {
    const out = id === "ENROUTE";
    const from = out ? HOME : TARGET;
    const to = out ? TARGET : HOME;
    const k = ease(p);
    // Bow each leg to opposite sides so the round trip forms a loop.
    const bow = Math.sin(Math.PI * k) * (out ? 0.55 : -0.55);
    x = from.x + (to.x - from.x) * k + bow * 0.45;
    z = from.z + (to.z - from.z) * k + bow;
    y = 1 + Math.sin(Math.PI * k) * 0.12;
  } else if (id === "HOVERING") {
    const a = ease(p) * Math.PI * 2;
    x = TARGET.x + Math.sin(a) * 0.12;
    z = TARGET.z + (1 - Math.cos(a)) * 0.08;
    y = 1;
  } else if (id === "LANDED") {
    y = 1 - ease(p / 0.75);
  }
  return { x, y, z };
}

/** Heading along the flight path; held steady while climbing, hovering and landing. */
function heading(time: number): number {
  const { index, progress: p } = stageAt(time);
  const id = missionStages[index].id;
  const outYaw = Math.atan2(TARGET.x - HOME.x, TARGET.z - HOME.z);

  if (id === "ENROUTE" || id === "RTL") {
    const start = stageStart(index);
    const d = missionStages[index].duration;
    const q = Math.min(0.9, Math.max(0.1, p));
    const a = position(start + (q - 0.05) * d);
    const b = position(start + (q + 0.05) * d);
    return Math.atan2(b.x - a.x, b.z - a.z);
  }
  if (id === "HOVERING") {
    const arrive = heading(stageStart(index) - 1e-6);
    const leave = heading(stageStart(index + 1));
    return arrive + wrapAngle(leave - arrive) * ease(p);
  }
  if (id === "LANDED") {
    const arrive = heading(stageStart(index) - 1e-6);
    return arrive + wrapAngle(outYaw - arrive) * ease(p);
  }
  if (id === "TAKEOFF") {
    const leave = heading(stageStart(index + 1));
    return outYaw + wrapAngle(leave - outYaw) * ease(p);
  }
  return outYaw;
}

function wrapAngle(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** Deterministic mission state at `time` seconds. */
export function sampleMission(time: number): MissionSample {
  const t = ((time % MISSION_LENGTH) + MISSION_LENGTH) % MISSION_LENGTH;
  const { index, progress } = stageAt(t);
  const stage = missionStages[index];
  const pos = position(t);
  const dt = 0.05;
  const next = position(t + dt);
  const vx = (next.x - pos.x) / dt;
  const vz = (next.z - pos.z) / dt;
  const ground = Math.hypot(vx, vz);

  const yaw = heading(t);
  const turn = wrapAngle(heading(t + dt) - yaw) / dt;
  const forward = vx * Math.sin(yaw) + vz * Math.cos(yaw);
  const side = vx * Math.cos(yaw) - vz * Math.sin(yaw);

  let throttle = 1;
  if (stage.id === "ARMING") throttle = 0.15 + ease(progress) * 0.45;
  if (stage.id === "LANDED") throttle = 1 - ease((progress - 0.75) / 0.25) * 0.85;

  const cruising = stage.id === "ENROUTE" || stage.id === "RTL";
  const speedMs = cruising ? CRUISE_SPEED_MS * Math.sin(Math.PI * progress) ** 0.6 : 0;

  return {
    stageIndex: index,
    stage,
    progress,
    ...pos,
    yaw,
    pitch: Math.max(-0.25, Math.min(0.25, forward * 0.9)),
    roll: Math.max(-0.25, Math.min(0.25, -side * 0.9 - (ground > 0.01 ? turn * 0.08 : 0))),
    throttle,
    altitudeM: Math.min(1, pos.y) * CRUISE_ALT_M,
    speedMs,
    batteryPct: Math.round(100 - (t / MISSION_LENGTH) * 22),
  };
}
