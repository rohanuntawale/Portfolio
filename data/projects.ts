export type ProjectId = "vannikawachh" | "qwen-gate" | "speaktwin" | "secondbrain" | "autopilot";

export interface Project {
  id: ProjectId;
  index: string;
  title: string;
  category: string;
  tagline: string;
  problem: string;
  description: string[];
  highlights: string[];
  stack: string[];
  /** Skill areas from data/graph.ts that this project uses. */
  areas: string[];
  href?: string;
  live?: string;
}

/** Accent colour for each project, matching its island in the 3D world. */
export const TINTS = ["#ff7a59", "#5ee0c8", "#ffc857", "#b48cff", "#6fb7ff"];

export const projects: Project[] = [
  {
    id: "vannikawachh",
    index: "01",
    title: "VanniKawachh",
    category: "Distress-response drone",
    tagline: "A women's safety system where a call for help dispatches a drone.",
    problem: "Someone in trouble may not be able to reach a phone. VanniKawachh treats her voice as the trigger.",
    description: [
      "VanniKawachh is a team-built women's safety system that needs no phone, app or wearable. Pole-mounted ESP32-S3 nodes listen for screams, cries and calls for help with a 34 kB on-device audio model, then send an AES-128-encrypted LoRa alert and a short clip to a Raspberry Pi 5 hub. The hub verifies the clip with a deeper audio model and weighs it against motion, darkness and time of day before dispatching.",
      "The response drone is an F450 quadcopter with a Pixhawk 2.4.8 running ArduPilot and a Raspberry Pi 4B companion computer. A Python mission executor drives it over MAVLink through takeoff, flight to the incident, a hover that records camera evidence, and the return home. I worked on the code and on integrating the hardware with the software.",
      "The full mission is validated in ArduCopter SITL, and the physical drone has flown supervised hovers. Real dispatch stays locked behind safety checks until outdoor validation is complete.",
    ],
    highlights: [
      "Two-stage distress detection: on-device screening, then hub verification",
      "Encrypted LoRa alerts with replay protection",
      "MAVLink mission state machine with battery, GPS, link and geofence failsafes",
      "FastAPI dispatch service and a live React + Leaflet dashboard",
      "Full mission passed 8 of 8 checks in ArduCopter SITL",
    ],
    stack: ["Python", "ArduPilot", "MAVLink", "DroneKit", "FastAPI", "Raspberry Pi", "ESP32", "LoRa", "React"],
    areas: ["realtime", "backend", "hardware"],
    href: "https://github.com/SV-1411/drone",
  },
  {
    id: "qwen-gate",
    index: "02",
    title: "Qwen-Gate",
    category: "LLM orchestration",
    tagline: "Spreads LLM traffic across accounts without breaking their rate limits.",
    problem: "Long-running agent workloads hit provider quotas. Qwen-Gate keeps them inside those limits.",
    description: [
      "Qwen-Gate is an orchestration layer that routes LLM requests across multiple accounts. Each account has its own rate-limit budget, and requests wait in a priority queue with exponential backoff, so sustained agent workloads stay inside provider quotas.",
      "Session management with TTL eviction keeps conversation context across asynchronous interactions. The service is a FastAPI REST API with typed request and response models, a /health endpoint and structured logs, packaged with Docker.",
    ],
    highlights: [
      "Per-account rate-limit budgets",
      "Priority queuing with exponential backoff",
      "Session management with TTL eviction",
      "Dockerized FastAPI service with health checks and structured logs",
    ],
    stack: ["Python", "FastAPI", "asyncio", "Docker"],
    areas: ["llm", "backend"],
  },
  {
    id: "speaktwin",
    index: "03",
    title: "SpeakTwin",
    category: "Speech and posture coach",
    tagline: "Real-time feedback on how you sound and how you hold yourself.",
    problem: "Practising a talk alone gives you no feedback on pace, filler words or posture.",
    description: [
      "SpeakTwin listens through the browser microphone and analyses speech in 2.5-second chunks. A FastAPI backend measures loudness, pitch and pauses, transcribes with Whisper, and scores pace, filler words and clarity into coaching feedback.",
      "Posture comes from MediaPipe Pose running in the browser. Only 33 landmark points are sent to the server, so video stays on the speaker's machine. Python turns those points into shoulder tilt, head tilt, torso lean and gesture rate, and fuses them with the voice score.",
      "Sessions keep running totals and smoothed trends, and can be exported as a report. Optional PyTorch models for pitch, voice activity and emotion plug in behind flags, and the app ships as Docker images.",
    ],
    highlights: [
      "Pitch, energy and pause analysis on 2.5 s audio chunks",
      "Cloud or local Whisper transcription",
      "Browser-side pose detection, with only landmarks sent to the server",
      "Aspect-corrected posture angles, with scoring limited to what the camera sees",
      "196 passing tests",
    ],
    stack: ["Python", "FastAPI", "NumPy", "Whisper", "MediaPipe", "PyTorch", "Docker"],
    areas: ["realtime", "backend", "llm"],
    href: "https://github.com/rohanuntawale/speaktwin",
  },
  {
    id: "secondbrain",
    index: "04",
    title: "SecondBrain",
    category: "RAG and MCP notes assistant",
    tagline: "Answers questions from your notes and lets an agent edit them.",
    problem: "A chatbot answering from your notes should show where each answer came from.",
    description: [
      "SecondBrain is a personal knowledge assistant over a vault of Markdown notes. Retrieval combines sentence embeddings with BM25 keyword search and a cross-encoder reranker, and every answer cites the note and heading it came from.",
      "One core engine serves both a Streamlit web app and an MCP server for Claude Desktop. Through MCP an agent can search, create, tag and link notes, find orphans and duplicates, and pull out action items. The model can be Groq in the cloud or Ollama locally, and embeddings can optionally persist in Supabase pgvector.",
    ],
    highlights: [
      "Hybrid retrieval: embeddings plus BM25, then cross-encoder reranking",
      "Answers cited as [note › heading]",
      "MCP tools to search, write, tag, link and merge notes",
      "Groq or Ollama, switched by configuration",
    ],
    stack: ["Python", "RAG", "MCP", "Sentence Transformers", "Streamlit", "NumPy", "pgvector"],
    areas: ["llm", "backend"],
    href: "https://github.com/rohanuntawale/SecondBrain",
  },
  {
    id: "autopilot",
    index: "05",
    title: "Autopilot",
    category: "Dynamic traffic simulation",
    tagline: "A* navigation that replans around moving obstacles.",
    problem: "A route planned once goes stale as soon as traffic moves.",
    description: [
      "Autopilot implements A* navigation on dynamic 2D grids. I benchmarked it against a Dijkstra baseline on runtime and node expansions, across multiple random seeds and grid sizes.",
      "Moving obstacles are handled with real-time heuristic updates, so routes are recomputed around them. The simulation is drawn with Pygame, and the pathfinding core is wrapped in a FastAPI service.",
    ],
    highlights: [
      "A* navigation on dynamic 2D grids",
      "Benchmarked against Dijkstra across seeds and grid sizes",
      "Routes recomputed around moving obstacles",
      "Pathfinding core exposed through FastAPI",
    ],
    stack: ["Python", "Pygame", "A* pathfinding", "FastAPI"],
    areas: ["algorithms", "backend"],
  },
];

export interface OtherBuild {
  title: string;
  summary: string;
  stack: string;
  href: string;
  live?: string;
}

export const otherBuilds: OtherBuild[] = [
  {
    title: "AI Job Agent",
    summary: "Takes a job description, scores the fit, and drafts a tailored resume, cover letter and outreach messages.",
    stack: "Python, Ollama, Gemini, Groq",
    href: "https://github.com/rohanuntawale/AI-Job-Agent",
  },
  {
    title: "Doceeto",
    summary: "A healthcare app linking a patient app, a doctor cockpit and an ops console for emergencies, consults and medicine orders.",
    stack: "Next.js, TypeScript, PostgreSQL",
    href: "https://github.com/rohanuntawale/Doceeto",
    live: "https://doceeto.vercel.app",
  },
  {
    title: "Face Mario",
    summary: "A six-level platformer in a single HTML file, where the player character is your own photo.",
    stack: "HTML, JavaScript",
    href: "https://github.com/rohanuntawale/face-mario",
  },
];
