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
  vannikawachh: { title: "From a call for help to the drone leaving", Demo: VanniDemo },
  "qwen-gate": { title: "How requests wait when accounts hit their limits", Demo: GateDemo },
  speaktwin: { title: "Sample voice and posture readings", Demo: SpeakDemo },
  secondbrain: { title: "Ask the sample notes and see the cited passages", Demo: BrainDemo },
  autopilot: { title: "A* against Dijkstra", Demo: PathDemo },
};

export default function ProjectDemo({ id, index }: { id: ProjectId; index: string }) {
  const { title, Demo } = DEMOS[id];
  return <DemoFrame index={index} title={title}>{(s) => <Demo {...s} />}</DemoFrame>;
}
