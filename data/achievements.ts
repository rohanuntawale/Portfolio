export interface Trophy {
  place: "P1" | "P2";
  title: string;
  event: string;
}

/** Real-world wins. */
export const trophies: Trophy[] = [
  {
    place: "P1",
    title: "Inter-Department Basketball — Winner",
    event: "Antaragini 2025",
  },
  {
    place: "P2",
    title: "Inter-Department Football — Runner-up",
    event: "Antaragini 2025",
  },
];

export interface SiteAchievement {
  id: string;
  name: string;
  description: string;
}

/** Unlockable while exploring the brain; persisted in localStorage. */
export const siteAchievements: SiteAchievement[] = [
  {
    id: "wanderer",
    name: "Wanderer",
    description: "Travel to a node from the constellation",
  },
  {
    id: "gardener",
    name: "Gardener",
    description: "Drag a node and rearrange the graph",
  },
  {
    id: "linker",
    name: "Linker",
    description: "Follow a [[wiki-link]] inside a note",
  },
  {
    id: "cartographer",
    name: "Cartographer",
    description: "Visit every section of the brain",
  },
  {
    id: "inquisitive",
    name: "Inquisitive",
    description: "Ask the brain a question",
  },
];
