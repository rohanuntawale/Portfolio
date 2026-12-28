import { profile } from "@/data/profile";
import { projects, otherBuilds, type ProjectId } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { seasons } from "@/data/experience";
import { trophies } from "@/data/achievements";

/**
 * A small retrieval layer over the site's own content. Every answer is
 * grounded in the data files and cites the page it came from. Runs in the
 * browser, so it needs no API key.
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
  about: { label: "About", href: "/about" },
  skills: { label: "Skills", href: "/about#skills" },
  projects: { label: "Projects", href: "/projects" },
  journey: { label: "Journey", href: "/journey" },
  contact: { label: "Contact", href: "/contact" },
};

export const SUGGESTIONS = [
  "What did you do at GIGZS?",
  "Tell me about Qwen-Gate",
  "What is VanniKawachh?",
  "Are you open to work?",
];

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

const PROJECT_MATCH: { id: ProjectId; kw: string[] }[] = [
  {
    id: "vannikawachh",
    kw: ["vannikawachh", "vanni", "drone", "quadrotor", "quadcopter", "uav", "pixhawk", "ardupilot", "arducopter", "mavlink", "dronekit", "esp32", "distress", "women's safety", "women safety", "robotics"],
  },
  { id: "qwen-gate", kw: ["qwen", "rate limit", "rate-limit", "quota", "orchestration", "gateway", "backoff"] },
  { id: "speaktwin", kw: ["speaktwin", "speak twin", "speech", "posture", "pose", "whisper", "mediapipe", "coach", "voice", "computer vision", "gesture"] },
  { id: "secondbrain", kw: ["secondbrain", "second brain", "rag", "mcp", "notes", "retrieval", "streamlit"] },
  { id: "autopilot", kw: ["autopilot", "a*", "pathfinding", "dijkstra", "pygame", "traffic", "simulation"] },
];

const projectSource = (id: string): Source => ({
  label: projects.find((p) => p.id === id)!.title,
  href: `/projects#${id}`,
});

export function ask(raw: string): Answer {
  const q = raw.toLowerCase().trim();

  if (!q) {
    return {
      text: "Ask about Rohan's projects, skills, experience, or how to reach him.",
      sources: [],
    };
  }

  if (/^(hi|hello|hey|yo|namaste|hola)\b/.test(q) && q.length < 22) {
    return {
      text: "Hi. Ask me about Rohan's projects, skills, experience, or how to get in touch.",
      sources: [],
    };
  }

  if (has(q, "gigzs", "experience", "worked", "work history", "job history", "internship")) {
    const gig = seasons.find((s) => s.id === "gigzs")!;
    return {
      text: `Rohan was an ${gig.title} at ${gig.org} (${gig.period}). ${gig.details.join(" ")}`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "contact", "email", "reach", "hire", "hiring", "available", "open to", "job", "opportun", "linkedin", "resume", "recruit", "remote")) {
    return {
      text: `${profile.availability} You can reach Rohan at ${profile.email}, on GitHub (@rohanuntawale) or LinkedIn (rohan-untawale).`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "education", "college", "degree", "cgpa", "study", "studied", "universit", "graduat", "btech", "b.tech", "school", "gpa")) {
    const edu = seasons.find((s) => s.id === "btech")!;
    return {
      text: `Rohan is a B.Tech Computer Science student at ${edu.org} (${edu.period}), with a ${edu.result}. ${edu.details[0]}`,
      sources: [NOTE.journey],
    };
  }

  for (const pm of PROJECT_MATCH) {
    if (pm.kw.some((k) => (k.length <= 4 ? new RegExp(`(^|[^a-z])${k.replace("*", "\\*")}($|[^a-z])`).test(q) : q.includes(k)))) {
      const p = projects.find((x) => x.id === pm.id);
      if (!p) continue;
      const body = p.id === "vannikawachh" ? p.description.slice(0, 2).join(" ") : p.description[0];
      return {
        text: `${p.title}: ${p.tagline} ${body}`,
        sources: [projectSource(pm.id), NOTE.projects],
      };
    }
  }

  const other = otherBuilds.find((b) => q.includes(b.title.toLowerCase()));
  if (other) {
    return { text: `${other.title}: ${other.summary}`, sources: [NOTE.projects] };
  }

  if (has(q, "project", "built", "build", "made", "portfolio", "work on", "shipped")) {
    const list = projects.map((p) => `• ${p.title}: ${p.tagline}`).join("\n");
    return {
      text: `Rohan's main projects:\n${list}`,
      sources: [NOTE.projects],
    };
  }

  if (has(q, "skill", "stack", "tech", "language", "tool", "framework", "good at", "strength", "strong", "expertise", "know")) {
    const core = skillGroups.map((g) => `${g.name}: ${g.skills.map((s) => s.name).join(", ")}`).join("\n");
    return { text: core, sources: [NOTE.skills] };
  }

  if (has(q, "sport", "basketball", "football", "hobby", "hobbies", "award", "achievement")) {
    const t = trophies.map((x) => `${x.place}, ${x.title} (${x.event})`).join("; ");
    return { text: `Outside code: ${t}.`, sources: [NOTE.about] };
  }

  if (has(q, "speak", "hindi", "marathi")) {
    return { text: `Rohan speaks ${profile.languages.join(", ")}.`, sources: [NOTE.about] };
  }

  if (has(q, "who", "about", "yourself", "introduce", "background", "rohan")) {
    return { text: profile.bio.join(" "), sources: [NOTE.about] };
  }

  return {
    text: "I don't have anything on that. Try asking about Rohan's projects, skills, experience, education, or how to reach him.",
    sources: [NOTE.about, NOTE.projects, NOTE.contact],
  };
}
