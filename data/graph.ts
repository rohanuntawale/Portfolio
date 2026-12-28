export type Hue = "cyan" | "violet" | "amber" | "mint" | "paper";
export type NodeKind = "hub" | "page" | "project" | "skill";

export interface GraphNode {
  id: string;
  label: string;
  hue: Hue;
  kind: NodeKind;
  r: number; // render radius for the constellation
  href: string;
}

export const HUE_HEX: Record<Hue, string> = {
  cyan: "#5fd4f4",
  violet: "#a78bfa",
  amber: "#f5b85f",
  mint: "#6ee7b7",
  paper: "#e9e4d8",
};

/** One graph, read by the landing constellation, every mini-map and every connections footer. */
export const graphNodes: GraphNode[] = [
  { id: "rohan", label: "rohan untawale", hue: "paper", kind: "hub", r: 26, href: "/" },

  // sections
  { id: "about", label: "about", hue: "amber", kind: "page", r: 15, href: "/about" },
  { id: "projects", label: "projects", hue: "cyan", kind: "page", r: 16, href: "/projects" },
  { id: "journey", label: "journey", hue: "amber", kind: "page", r: 15, href: "/journey" },
  { id: "contact", label: "contact", hue: "mint", kind: "page", r: 15, href: "/contact" },
  { id: "facts", label: "just the facts", hue: "paper", kind: "page", r: 12, href: "/facts" },

  // projects
  { id: "secondbrain", label: "secondbrain", hue: "cyan", kind: "project", r: 15, href: "/projects#secondbrain" },
  { id: "autopilot", label: "autopilot sim", hue: "cyan", kind: "project", r: 14, href: "/projects#autopilot" },
  { id: "vannikawachh", label: "vannikawachh", hue: "cyan", kind: "project", r: 14, href: "/projects#vannikawachh" },
  { id: "gesture", label: "gesture control", hue: "cyan", kind: "project", r: 14, href: "/projects#gesture" },

  // skills
  { id: "python", label: "python & core cs", hue: "violet", kind: "skill", r: 11, href: "/about#skills" },
  { id: "aiml", label: "ai / ml", hue: "violet", kind: "skill", r: 11, href: "/about#skills" },
  { id: "cv", label: "computer vision", hue: "violet", kind: "skill", r: 11, href: "/about#skills" },
  { id: "fullstack", label: "full-stack", hue: "violet", kind: "skill", r: 10, href: "/about#skills" },
];

export const graphEdges: [string, string][] = [
  // hub → sections
  ["rohan", "about"],
  ["rohan", "projects"],
  ["rohan", "journey"],
  ["rohan", "contact"],
  ["rohan", "facts"],

  // projects hub → projects
  ["projects", "secondbrain"],
  ["projects", "autopilot"],
  ["projects", "vannikawachh"],
  ["projects", "gesture"],

  // about → skills (skills are documented on the about note)
  ["about", "python"],
  ["about", "aiml"],
  ["about", "cv"],
  ["about", "fullstack"],

  // the weave: projects ↔ the skills they exercise
  ["secondbrain", "aiml"],
  ["secondbrain", "python"],
  ["autopilot", "python"],
  ["autopilot", "aiml"],
  ["vannikawachh", "fullstack"],
  ["vannikawachh", "aiml"],
  ["vannikawachh", "python"],
  ["gesture", "cv"],
  ["gesture", "aiml"],

  // section cross-links
  ["about", "journey"],
  ["journey", "contact"],
  ["about", "contact"],
  ["facts", "about"],
];

const byId = new Map(graphNodes.map((n) => [n.id, n]));

export function getNode(id: string): GraphNode | undefined {
  return byId.get(id);
}

/** Direct neighbors of a node (either edge direction), excluding itself. */
export function neighbors(id: string): GraphNode[] {
  const ids = new Set<string>();
  for (const [a, b] of graphEdges) {
    if (a === id) ids.add(b);
    else if (b === id) ids.add(a);
  }
  return [...ids].map((i) => byId.get(i)!).filter(Boolean);
}

/** Linear reading order for the prev/next pager (facts sits outside the loop). */
export const readingOrder = ["about", "projects", "journey", "contact"];
