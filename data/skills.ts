import type { ProjectId } from "@/data/projects";

export interface Skill {
  name: string;
  /** Projects on this site that use the skill. */
  used: ProjectId[];
}

export interface SkillGroup {
  id: string;
  name: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    name: "Languages",
    skills: [
      { name: "Python", used: ["vannikawachh", "qwen-gate", "speaktwin", "secondbrain", "autopilot"] },
      { name: "SQL", used: ["secondbrain"] },
      { name: "C++", used: [] },
    ],
  },
  {
    id: "ai",
    name: "AI/ML and LLMs",
    skills: [
      { name: "LLM agent orchestration", used: ["qwen-gate", "secondbrain"] },
      { name: "RAG pipelines", used: ["secondbrain"] },
      { name: "LangChain", used: [] },
      { name: "LlamaIndex", used: [] },
      { name: "LLM APIs (OpenAI, Anthropic, Gemini)", used: ["speaktwin"] },
      { name: "Vector DBs (ChromaDB, Pinecone)", used: [] },
      { name: "PyTorch", used: ["speaktwin"] },
      { name: "Scikit-learn", used: ["speaktwin"] },
      { name: "OpenCV", used: [] },
      { name: "NumPy", used: ["speaktwin", "secondbrain"] },
    ],
  },
  {
    id: "backend",
    name: "Backend and infrastructure",
    skills: [
      { name: "FastAPI", used: ["vannikawachh", "qwen-gate", "speaktwin", "autopilot"] },
      { name: "REST APIs", used: ["qwen-gate", "speaktwin"] },
      { name: "asyncio", used: ["qwen-gate"] },
      { name: "PostgreSQL", used: ["secondbrain"] },
      { name: "Docker", used: ["qwen-gate", "speaktwin"] },
      { name: "Git", used: [] },
      { name: "Linux", used: [] },
    ],
  },
  {
    id: "core",
    name: "Core CS",
    skills: [
      { name: "Data Structures & Algorithms", used: ["autopilot", "qwen-gate"] },
      { name: "System Design", used: ["qwen-gate", "vannikawachh"] },
      { name: "OOP", used: [] },
    ],
  },
];
