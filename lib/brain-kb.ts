import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { seasons } from "@/data/experience";
import { trophies } from "@/data/achievements";

/**
 * "Ask my brain" — a small retrieval layer over Rohan's own content.
 * Every answer is grounded in the data files and cites the note it came
 * from (SecondBrain's pitch, in miniature). Runs entirely in the browser,
 * no API key, so it works on a static deploy.
 */

export interface Source {
  label: string;
  href: string;
}
export interface Answer {
  text: string;
  sources: Source[];
}

const NOTE = {
  about: { label: "about", href: "/about" },
  skills: { label: "skills", href: "/about#skills" },
  projects: { label: "projects", href: "/projects" },
  journey: { label: "journey", href: "/journey" },
  contact: { label: "contact", href: "/contact" },
};

export const SUGGESTIONS = [
  "What have you built with computer vision?",
  "What are your strongest skills?",
  "Tell me about SecondBrain",
  "Are you open to an internship?",
];

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

// map a topic/tech in the question to the project it belongs to
const PROJECT_MATCH: { id: string; kw: string[] }[] = [
  // First, so "autonomous drone" or "drone camera" is not claimed by another project.
  {
    id: "vannikawachh",
    kw: ["vannikawachh", "vanni", "drone", "quadrotor", "quadcopter", "uav", "pixhawk", "ardupilot", "arducopter", "mavlink", "dronekit", "esp32", "distress", "women's safety", "women safety", "robotics"],
  },
  {
    id: "gesture",
    kw: ["computer vision", "cv", "opencv", "gesture", "camera", "image processing", "touchless", "vision"],
  },
  {
    id: "secondbrain",
    kw: ["rag", "mcp", "llm", "secondbrain", "second brain", "notes", "knowledge", "retrieval", "groq", "ollama", "vector", "streamlit", "agent"],
  },
  {
    id: "autopilot",
    kw: ["pathfinding", "a*", "astar", "a star", "autopilot", "navigation", "simulation", "pygame", "traffic", "autonomous"],
  },
];

const projectById = (id: string) => projects.find((p) => p.id === id);
const projectSource = (id: string): Source => ({
  label: id,
  href: `/projects#${id}`,
});

export function ask(raw: string): Answer {
  const q = raw.toLowerCase().trim();

  if (!q) {
    return {
      text: "Ask me anything about Rohan — his projects, skills, experience, or how to reach him.",
      sources: [],
    };
  }

  // greeting
  if (/^(hi|hello|hey|yo|namaste|hola)\b/.test(q) && q.length < 22) {
    return {
      text: "Hi! I'm Rohan's second brain. Ask me about his projects, skills, experience, or how to get in touch.",
      sources: [],
    };
  }

  // contact / hiring
  if (
    has(q, "contact", "email", "reach", "hire", "hiring", "available", "availab", "internship", "job", "opportun", "connect", "linkedin", "resume", "recruit", " cv")
  ) {
    return {
      text: `You can reach Rohan at ${profile.email}, on GitHub (@rohanuntawale) or LinkedIn (rohan-untawale). He's open to AI/ML internships right now, and full-time roles from ${profile.gradYear}.`,
      sources: [NOTE.contact],
    };
  }

  // education
  if (
    has(q, "education", "college", "degree", "cgpa", "study", "studied", "universit", "graduat", "btech", "b.tech", "school", "academ", "marks", "gpa")
  ) {
    const edu = seasons.find((s) => s.id === "btech")!;
    return {
      text: `Rohan is a B.Tech Computer Science student at ${edu.org} (2023–2027), currently at ${edu.result}. His coursework spans Data Structures & Algorithms, OOP, DBMS, Artificial Intelligence, Machine Learning and Software Engineering.`,
      sources: [NOTE.journey],
    };
  }

  // experience
  if (has(q, "experience", "intern", "gigzs", "currently work", "current role", "where do you work", "job history")) {
    const gig = seasons.find((s) => s.id === "gigzs")!;
    return {
      text: `Since March 2026 Rohan has been an ${gig.title} at ${gig.org} — working on data validation and preprocessing, model training/testing and evaluation, debugging AI systems, and performance optimization.`,
      sources: [NOTE.journey],
    };
  }

  // a specific project by topic/tech
  for (const pm of PROJECT_MATCH) {
    if (pm.kw.some((k) => q.includes(k))) {
      const p = projectById(pm.id);
      if (!p) continue;
      return {
        text: `${p.title} — "${p.tagline}" ${p.id === "vannikawachh" ? p.description.slice(0, 2).join(" ") : p.description[0]}`,
        sources: [projectSource(pm.id), NOTE.projects],
      };
    }
  }

  // list projects
  if (has(q, "project", "built", "build", "made", "portfolio", "work on", "showcase", "shipped")) {
    const list = projects.map((p) => `• ${p.title} — ${p.tagline}`).join("\n");
    return {
      text: `Rohan has shipped four main projects:\n${list}\nAsk about any one for the details.`,
      sources: [NOTE.projects],
    };
  }

  // skills
  if (
    has(q, "skill", "stack", "tech", "technolog", "language", "tool", "framework", "good at", "strength", "strong", "best at", "expertise", "know")
  ) {
    const core = skillGroups
      .map((g) => `${g.name}: ${g.skills.map((s) => s.name).join(", ")}`)
      .join("\n");
    return {
      text: `Rohan's toolkit —\n${core}`,
      sources: [NOTE.skills],
    };
  }

  // who / about
  if (has(q, "who", "about", "yourself", "introduce", "your name", "background", "rohan")) {
    return {
      text: `${profile.bio[0]} ${profile.bio[1]}`,
      sources: [NOTE.about],
    };
  }

  // sports / hobbies / wins
  if (has(q, "sport", "basketball", "football", "hobby", "hobbies", "fun", "outside", "extracurric", "award", "win", "achievement", "trophy")) {
    const t = trophies.map((x) => `${x.place} — ${x.title} (${x.event})`).join("; ");
    return {
      text: `Beyond code, Rohan plays competitive college sport: ${t}.`,
      sources: [NOTE.contact],
    };
  }

  // languages
  if (has(q, "spoken language", "speak", "hindi", "marathi", "which language")) {
    return {
      text: `Rohan speaks ${profile.languages.join(", ")}.`,
      sources: [NOTE.about],
    };
  }

  // fallback
  return {
    text: "I don't have a specific note on that yet. Try asking about Rohan's projects, skills, experience, education, or how to reach him.",
    sources: [NOTE.about, NOTE.projects, NOTE.contact],
  };
}
