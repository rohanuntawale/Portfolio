import { profile } from "@/data/profile";
import { projects, otherBuilds, type Project, type ProjectId } from "@/data/projects";
import { skillGroups } from "@/data/skills";
import { seasons } from "@/data/experience";
import { trophies } from "@/data/achievements";
import { droneRole } from "@/data/vannikawachh";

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
  resume: { label: "Resume", href: "/facts" },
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
  { id: "qwen-gate", kw: ["qwen-gate", "qwen gate", "qwen", "rate limit", "rate-limit", "quota", "orchestration", "gateway", "backoff"] },
  { id: "speaktwin", kw: ["speaktwin", "speak twin", "speech", "posture", "pose", "whisper", "mediapipe", "coach", "voice", "computer vision", "gesture"] },
  { id: "secondbrain", kw: ["secondbrain", "second brain", "rag", "mcp", "notes", "retrieval", "streamlit"] },
  { id: "autopilot", kw: ["autopilot", "a*", "pathfinding", "dijkstra", "pygame", "traffic", "simulation"] },
];

const projectSource = (id: string): Source => ({
  label: projects.find((p) => p.id === id)!.title,
  href: `/projects#${id}`,
});

const gig = () => seasons.find((s) => s.id === "gigzs")!;
const edu = () => seasons.find((s) => s.id === "btech")!;
const hsc = () => seasons.find((s) => s.id === "hsc")!;
const cbse = () => seasons.find((s) => s.id === "cbse")!;
const projectById = (id: ProjectId) => projects.find((p) => p.id === id)!;
const skillGroup = (id: string) => skillGroups.find((g) => g.id === id)!;
const names = (id: string) => skillGroup(id).skills.map((s) => s.name);
const join = (items: string[]) =>
  items.length <= 1 ? items[0] ?? "" : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

const PROJECT_VOICE: Record<ProjectId, (p: Project) => string> = {
  vannikawachh: (p) =>
    `${p.tagline} ${p.description[0]} ${p.description[1]} ${p.description[2]}`,
  "qwen-gate": (p) =>
    `${p.description[0]} ${p.description[1]}`,
  speaktwin: (p) =>
    `${p.tagline} ${p.description[0]} ${p.description[1]}`,
  secondbrain: (p) =>
    `${p.description[0]} ${p.description[1]}`,
  autopilot: (p) =>
    `${p.tagline} ${p.description[0]} ${p.description[1]}`,
};

function matchProject(q: string): Project | undefined {
  for (const pm of PROJECT_MATCH) {
    if (pm.kw.some((k) => (k.length <= 4 ? new RegExp(`(^|[^a-z])${k.replace("*", "\\*")}($|[^a-z])`).test(q) : q.includes(k)))) {
      return projects.find((x) => x.id === pm.id);
    }
  }
  return undefined;
}

function projectAnswer(p: Project, q: string): Answer {
  const sources = [projectSource(p.id), NOTE.projects];
  if (has(q, "stack", "built with", "tech used", "tools", "framework", "written in")) {
    return { text: `${p.title} is built with ${join(p.stack)}.`, sources };
  }
  if (has(q, "problem", "why did", "why build", "solve", "purpose")) {
    return { text: `${p.title} starts from this problem: ${p.problem}`, sources };
  }
  if (p.id === "vannikawachh" && has(q, "your role", "your part", "what did you", "you do", "contribute", "your work")) {
    return {
      text: `${droneRole} ${p.description[1]}`,
      sources,
    };
  }
  if (has(q, "highlight", "feature", "how does", "how it works", "architecture")) {
    return {
      text: `${p.title}: ${p.highlights.join(". ")}.`,
      sources,
    };
  }
  return { text: PROJECT_VOICE[p.id](p), sources };
}

function gigzsAnswer(q: string): Answer {
  const g = gig();
  const sources = [NOTE.journey];
  if (has(q, "rag", "pipeline", "document", "q&a", "qa")) {
    return {
      text: `At GIGZS, ${g.details[1]} That internship ran ${g.period} as an ${g.title}, remote.`,
      sources,
    };
  }
  if (has(q, "agent", "workflow", "automat")) {
    return {
      text: `At GIGZS, ${g.details[0]} The role was ${g.title} at ${g.org}, ${g.period}.`,
      sources,
    };
  }
  if (has(q, "docker", "fastapi", "container", "deploy", "log")) {
    return {
      text: `At GIGZS, ${g.details[2]} I was an ${g.title} there from ${g.period}.`,
      sources,
    };
  }
  if (has(q, "when", "period", "how long", "date", "duration")) {
    return {
      text: `The GIGZS internship ran ${g.period}. I was an ${g.title} at ${g.org}.`,
      sources,
    };
  }
  return {
    text: `At GIGZS I worked as an ${g.title} (${g.org}, ${g.period}). ${g.details.join(" ")}`,
    sources,
  };
}

function findSkill(q: string) {
  for (const g of skillGroups) {
    for (const s of g.skills) {
      const n = s.name.toLowerCase();
      if (n.length <= 3 ? new RegExp(`(^|[^a-z])${n.replace("+", "\\+")}($|[^a-z])`).test(q) : q.includes(n.split(" (")[0].toLowerCase())) {
        return s;
      }
    }
  }
  const extras: { name: string; used: ProjectId[] }[] = [
    { name: "React", used: ["vannikawachh"] },
    { name: "Whisper", used: ["speaktwin"] },
    { name: "MediaPipe", used: ["speaktwin"] },
    { name: "Ollama", used: ["secondbrain"] },
    { name: "Groq", used: ["secondbrain"] },
  ];
  return extras.find((s) => q.includes(s.name.toLowerCase()));
}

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

  const other = otherBuilds.find((b) => q.includes(b.title.toLowerCase()) || (b.title === "AI Job Agent" && has(q, "job agent")) || (b.title === "Face Mario" && has(q, "face mario", "mario")));
  if (other) {
    return {
      text: `${other.title} is one of Rohan's side builds. ${other.summary} It uses ${other.stack}.`,
      sources: [NOTE.projects],
    };
  }

  if (has(q, "gigzs")) {
    return gigzsAnswer(q);
  }

  if (has(q, "email", "e-mail", "mail id", "gmail")) {
    return {
      text: `Rohan's email is ${profile.email}.`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "phone", "mobile", "call you", "whatsapp")) {
    return {
      text: `Rohan's phone number is ${profile.phone}.`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "linkedin")) {
    return {
      text: `Rohan's LinkedIn is linkedin.com/in/rohan-untawale.`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "github")) {
    return {
      text: `Rohan's GitHub is github.com/rohanuntawale.`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "resume", "cv pdf", "curriculum")) {
    return {
      text: `You can download Rohan's resume as a PDF from this site, or read the same facts on the Resume page.`,
      sources: [NOTE.resume, NOTE.contact],
    };
  }

  if (has(q, "open to", "available", "availability", "looking for", "hire", "hiring", "recruit", "opportun", "full time", "full-time", "relocat")) {
    return {
      text: `Yes. ${profile.availability}`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "remote") && !has(q, "gigzs")) {
    return {
      text: `Yes. ${profile.availability}`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "cgpa", "gpa")) {
    return {
      text: `Rohan's CGPA is ${edu().result?.replace("CGPA ", "")}. That is the B.Tech result at ${edu().org}.`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "coursework", "subjects", "course work")) {
    return {
      text: `${edu().details[0]}`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "graduat", "which year", "pass out", "class of")) {
    return {
      text: `Rohan graduates in ${profile.gradYear} with a B.Tech in Computer Science Engineering from ${edu().org}.`,
      sources: [NOTE.journey, NOTE.about],
    };
  }

  if (has(q, "college", "universit", "raisoni")) {
    return {
      text: `Rohan studies at ${edu().org}, in the B.Tech Computer Science Engineering programme (${edu().period}).`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "class xii", "hsc", "12th", "twelfth")) {
    return {
      text: `Rohan completed Class XII (HSC) at ${hsc().org} in ${hsc().period}, with ${hsc().result}.`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "class x", "cbse", "10th", "tenth")) {
    return {
      text: `Rohan completed Class X (CBSE) at ${cbse().org} in ${cbse().period}, with ${cbse().result}.`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "education", "degree", "study", "studied", "btech", "b.tech", "school")) {
    const e = edu();
    return {
      text: `Rohan is a B.Tech Computer Science Engineering student at ${e.org} (${e.period}), with a ${e.result}. ${e.details[0]}`,
      sources: [NOTE.journey],
    };
  }

  if (has(q, "experience with", "experience in", "worked with")) {
    const skillHit = findSkill(q);
    if (skillHit) {
      const used = skillHit.used.map((id) => projectById(id).title);
      return {
        text: used.length ? `${skillHit.name} shows up in ${join(used)}.` : `${skillHit.name} is on Rohan's skills list.`,
        sources: [NOTE.skills],
      };
    }
  }

  if (has(q, "experience", "worked", "work history", "job history", "internship") || /(^|[^a-z])intern(ship)?([^a-z]|$)/.test(q)) {
    const g = gig();
    return {
      text: `Rohan's internship is ${g.title} at ${g.org} (${g.period}). ${g.details.join(" ")}`,
      sources: [NOTE.journey],
    };
  }

  const named = matchProject(q);
  if (named) {
    return projectAnswer(named, q);
  }

  const spokenCue = has(q, "speak", "spoken", "fluent", "hindi", "marathi", "mother tongue");
  const programmingCue = has(q, "programming", "coding language", "code in", "program in", "python", "c++", "sql");
  if (spokenCue && has(q, "language", "speak", "hindi", "marathi", "fluent")) {
    return {
      text: `Rohan speaks ${join(profile.languages)}.`,
      sources: [NOTE.about],
    };
  }
  if (programmingCue && has(q, "language", "python", "c++", "sql", "programming")) {
    const langs = names("languages");
    return {
      text: `Rohan's programming languages are ${join(langs)}. Python shows up across the featured projects; SQL is used with SecondBrain.`,
      sources: [NOTE.skills],
    };
  }
  if (has(q, "language")) {
    if (has(q, "speak", "spoken")) {
      return { text: `Rohan speaks ${join(profile.languages)}.`, sources: [NOTE.about] };
    }
    return {
      text: `For code, Rohan uses ${join(names("languages"))}. Spoken languages are ${join(profile.languages)}.`,
      sources: [NOTE.skills, NOTE.about],
    };
  }

  const skillHit = findSkill(q);
  if (skillHit && (has(q, "know", "use", "used", "experience with", "familiar", "skill") || q.split(/\s+/).length <= 3)) {
    const used = skillHit.used.map((id) => projectById(id).title);
    if (used.length) {
      return {
        text: `${skillHit.name} shows up in ${join(used)}.`,
        sources: [NOTE.skills, ...skillHit.used.slice(0, 2).map(projectSource)],
      };
    }
    return {
      text: `${skillHit.name} is listed among Rohan's ${skillGroups.find((g) => g.skills.some((s) => s.name === skillHit.name))?.name ?? "skills"}.`,
      sources: [NOTE.skills],
    };
  }

  if (has(q, "stack", "tech stack", "tools", "framework", "infrastructure")) {
    return {
      text: `Rohan's working stack centres on ${join(names("languages").slice(0, 1))} with ${join(["FastAPI", "asyncio", "Docker", "REST APIs"])} for services. For model work he uses LLM APIs, RAG pipelines and agent orchestration, plus PostgreSQL, Git and Linux around the services.`,
      sources: [NOTE.skills],
    };
  }

  if (has(q, "ai/ml", "machine learning", "llm", "pytorch", "langchain")) {
    return {
      text: `On the AI side Rohan works with ${join(names("ai"))}.`,
      sources: [NOTE.skills],
    };
  }

  if (has(q, "backend", "fastapi", "docker")) {
    return {
      text: `For backend and infrastructure Rohan uses ${join(names("backend"))}. FastAPI is the service layer on VanniKawachh, Qwen-Gate, SpeakTwin and Autopilot.`,
      sources: [NOTE.skills],
    };
  }

  if (has(q, "skill", "good at", "strength", "strong", "expertise", "toolbox")) {
    const lines = skillGroups.map((g) => `${g.name}: ${g.skills.map((s) => s.name).join(", ")}`);
    return {
      text: `Rohan's skills, grouped the same way as the About page:\n${lines.join("\n")}`,
      sources: [NOTE.skills],
    };
  }

  if (has(q, "basketball")) {
    const t = trophies.find((x) => x.title.toLowerCase().includes("basketball"))!;
    return {
      text: `Rohan was ${t.place} of ${t.title} at ${t.event}.`,
      sources: [NOTE.about],
    };
  }
  if (has(q, "football")) {
    const t = trophies.find((x) => x.title.toLowerCase().includes("football"))!;
    return {
      text: `Rohan was ${t.place} of ${t.title} at ${t.event}.`,
      sources: [NOTE.about],
    };
  }
  if (has(q, "sport", "hobby", "hobbies", "award", "achievement", "off the keyboard")) {
    const t = trophies.map((x) => `${x.place}, ${x.title} (${x.event})`).join("; ");
    return { text: `Off the keyboard: ${t}.`, sources: [NOTE.about] };
  }

  if (has(q, "based", "live", "location", "nagpur", "where are you", "where do you", "from?")) {
    return {
      text: `Rohan is based in ${profile.base}.`,
      sources: [NOTE.about, NOTE.contact],
    };
  }

  if (has(q, "your role", "what do you do", "job title", "ai engineer")) {
    return {
      text: `Rohan is an ${profile.role}. ${profile.headline}`,
      sources: [NOTE.about],
    };
  }

  if (has(q, "project", "built", "build", "made", "portfolio", "work on", "shipped")) {
    const list = projects.map((p) => `• ${p.title}: ${p.tagline}`).join("\n");
    const extras = otherBuilds.map((b) => b.title).join(", ");
    return {
      text: `Rohan's featured projects:\n${list}\nSide builds include ${extras}.`,
      sources: [NOTE.projects],
    };
  }

  if (has(q, "who are you", "who is", "introduce", "yourself", "your name")) {
    return {
      text: `I'm ${profile.name}, an ${profile.role} based in ${profile.base}. I'm a final-year Computer Science student at G H Raisoni College of Engineering, graduating in ${profile.gradYear}. ${profile.headline}`,
      sources: [NOTE.about],
    };
  }

  if (has(q, "who", "about", "background", "rohan")) {
    return {
      text: profile.bio.join(" "),
      sources: [NOTE.about],
    };
  }

  if (has(q, "contact", "reach", "get in touch", "write to")) {
    return {
      text: `You can reach Rohan at ${profile.email}, on GitHub (@rohanuntawale) or LinkedIn (rohan-untawale). ${profile.availability}`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "job")) {
    return {
      text: `Yes. ${profile.availability}`,
      sources: [NOTE.contact],
    };
  }

  if (has(q, "know")) {
    const lines = skillGroups.map((g) => `${g.name}: ${g.skills.map((s) => s.name).join(", ")}`);
    return {
      text: `Rohan's skills, grouped the same way as the About page:\n${lines.join("\n")}`,
      sources: [NOTE.skills],
    };
  }

  return {
    text: "Ask about Rohan's projects, skills, experience, education, or how to reach him.",
    sources: [NOTE.about, NOTE.projects, NOTE.contact],
  };
}
