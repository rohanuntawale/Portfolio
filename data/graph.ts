import { projects } from "@/data/projects";

export interface GraphNode {
  id: string;
  label: string;
  kind: "project" | "skill";
  href: string;
}

export const skillAreas = [
  { id: "llm", label: "LLMs and RAG" },
  { id: "realtime", label: "Real-time audio and vision" },
  { id: "backend", label: "Backend services" },
  { id: "hardware", label: "Hardware integration" },
  { id: "algorithms", label: "Algorithms" },
];

/** Projects and the skill areas they use, drawn on the landing-page map. */
export const graphNodes: GraphNode[] = [
  ...projects.map((p) => ({ id: p.id, label: p.title, kind: "project" as const, href: `/projects#${p.id}` })),
  ...skillAreas.map((s) => ({ ...s, kind: "skill" as const, href: "/about#skills" })),
];

export const graphEdges: [string, string][] = projects.flatMap((p) =>
  p.areas.map((a) => [p.id, a] as [string, string]),
);

export function neighbors(id: string): string[] {
  return graphEdges.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));
}

export const pages = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/journey", label: "Journey" },
  { href: "/contact", label: "Contact" },
  { href: "/facts", label: "Resume" },
];
