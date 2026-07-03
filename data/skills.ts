export interface Skill {
  name: string;
  level: number; // 0–100
}

export interface SkillGroup {
  id: string;
  name: string;
  hue: "cyan" | "violet" | "amber" | "mint";
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "core",
    name: "Languages & Core CS",
    hue: "violet",
    skills: [
      { name: "Python", level: 92 },
      { name: "C++", level: 78 },
      { name: "Data Structures & Algorithms", level: 85 },
      { name: "Object-Oriented Programming", level: 88 },
      { name: "Problem Solving", level: 86 },
    ],
  },
  {
    id: "ai",
    name: "AI & Machine Learning",
    hue: "cyan",
    skills: [
      { name: "Machine Learning", level: 86 },
      { name: "Computer Vision", level: 88 },
      { name: "Model Training & Validation", level: 84 },
      { name: "Model Testing & Evaluation", level: 82 },
      { name: "Performance Optimization", level: 80 },
    ],
  },
  {
    id: "tools",
    name: "Libraries & Frameworks",
    hue: "amber",
    skills: [
      { name: "OpenCV", level: 87 },
      { name: "NumPy", level: 85 },
      { name: "Pygame", level: 82 },
      { name: "FastAPI", level: 74 },
      { name: "React + TypeScript", level: 72 },
    ],
  },
  {
    id: "practice",
    name: "Practices & Tooling",
    hue: "mint",
    skills: [
      { name: "Git & GitHub", level: 88 },
      { name: "Debugging", level: 90 },
      { name: "Testing", level: 84 },
      { name: "Team Collaboration", level: 92 },
    ],
  },
];
