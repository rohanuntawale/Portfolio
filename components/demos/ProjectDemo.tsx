"use client";

import type { ProjectId } from "@/data/projects";
import DemoFrame from "./DemoFrame";
import VanniDemo from "./VanniDemo";
import GateDemo from "./GateDemo";
import SpeakDemo from "./SpeakDemo";
import BrainDemo from "./BrainDemo";
import PathDemo from "./PathDemo";

export interface DemoProps {
  inView: boolean;
  reduced: boolean;
}

const DEMOS: Record<ProjectId, { title: string; Demo: (p: DemoProps) => React.ReactNode }> = {
  vannikawachh: { title: "From a call for help to dispatch", Demo: VanniDemo },
  "qwen-gate": { title: "Rate-limited request routing", Demo: GateDemo },
  speaktwin: { title: "Voice and posture readings", Demo: SpeakDemo },
  secondbrain: { title: "Retrieval with citations", Demo: BrainDemo },
  autopilot: { title: "A* against Dijkstra", Demo: PathDemo },
};

export default function ProjectDemo({ id, index }: { id: ProjectId; index: string }) {
  const { title, Demo } = DEMOS[id];
  return <DemoFrame index={index} title={title}>{(s) => <Demo {...s} />}</DemoFrame>;
}
