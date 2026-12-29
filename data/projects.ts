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
    tagline: "A women's safety system that sends a drone when it hears a call for help.",
    problem: "Someone in trouble may not be able to reach a phone. VanniKawachh uses her voice as the alarm.",
    description: [
      "VanniKawachh is a team-built women's safety system. The person in trouble can trigger it with her voice alone, so a phone, an app, or a wearable is optional. Pole-mounted nodes built on an ESP32-S3, a small Wi-Fi microcontroller, listen for screams, cries, and calls for help. A 34 kB audio model on the node does a first pass. If it thinks it heard distress, the node sends an AES-128-encrypted alert over LoRa, a long-range radio link that works with very little power, plus a short clip, to a Raspberry Pi 5 hub. The hub runs a deeper audio model on the clip and also looks at motion, darkness, and time of day before it dispatches anything.",
      "The response drone is an F450 quadcopter. A Pixhawk 2.4.8 flight controller runs ArduPilot, the open-source autopilot that keeps the aircraft stable and flies it to waypoints. A Raspberry Pi 4B sits beside it as the companion computer. My Python mission code talks to the Pixhawk over MAVLink, the message protocol drones use for commands and telemetry. The mission takes off, flies to the incident, hovers while the Pi Camera Module 3 records evidence, then returns home. I worked on the code and on integrating the hardware with the software.",
      "The full mission is checked in ArduCopter SITL, a software simulation of the ArduPilot copter firmware. The physical drone has flown supervised hovers. Real dispatch stays locked behind safety checks until outdoor validation is complete.",
    ],
    highlights: [
      "The node screens audio on the device, then the hub verifies the clip",
      "LoRa alerts are encrypted and carry a replay counter, so an old packet cannot be reused",
      "The MAVLink mission has failsafes for battery, GPS, radio link, and geofence",
      "A FastAPI dispatch service and a live React + Leaflet dashboard",
      "The full mission passed 8 of 8 checks in ArduCopter SITL",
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
    tagline: "Sends LLM requests across several accounts so none of them blows its rate limit.",
    problem: "A long-running agent can burn through a provider's request quota. Qwen-Gate keeps the traffic inside those limits.",
    description: [
      "Qwen-Gate sits in front of LLM providers. An LLM, or large language model, is the kind of model that answers in text. Each account has a rate limit, a cap on how many requests it will accept in a window. Qwen-Gate routes requests across several accounts, each with its own budget. If every account is busy, the request waits in a priority queue. After a miss it retries with exponential backoff, waiting longer after each failure, so a long agent job stays inside the provider quotas.",
      "Sessions keep the conversation context between asynchronous calls. A TTL, or time to live, drops a session after it sits unused. The service is a FastAPI REST API, with typed request and response models, a /health endpoint, and structured logs, packaged with Docker.",
    ],
    highlights: [
      "Each account has its own rate-limit budget",
      "Urgent work jumps a priority queue; retries use exponential backoff",
      "Sessions keep chat context, then TTL eviction drops idle ones",
      "A Dockerized FastAPI service with health checks and structured logs",
    ],
    stack: ["Python", "FastAPI", "asyncio", "Docker"],
    areas: ["llm", "backend"],
  },
  {
    id: "speaktwin",
    index: "03",
    title: "SpeakTwin",
    category: "Speech and posture coach",
    tagline: "Live feedback on how you sound and how you hold yourself while you talk.",
    problem: "If you practise a talk alone, nobody tells you that you rushed, said \"um\" too often, or slouched.",
    description: [
      "SpeakTwin is a coach for talks. It listens through the browser microphone and cuts the audio into 2.5-second chunks. A FastAPI backend measures loudness, pitch, and pauses. Whisper, a speech-to-text model, turns the audio into words. From that transcript the backend scores pace, filler words, and clarity, then writes coaching feedback.",
      "Posture comes from MediaPipe Pose, a model that finds body joints in a camera frame, running in the browser. Only 33 landmark points go to the server, so the video stays on the speaker's machine. Python turns those points into shoulder tilt, head tilt, torso lean, and gesture rate, and combines them with the voice score.",
      "A session keeps running totals and smoothed trends, and you can export a report. Optional PyTorch models for pitch, voice activity, and emotion plug in behind flags. The app ships as Docker images.",
    ],
    highlights: [
      "Pitch, energy, and pause analysis on 2.5 s audio chunks",
      "Whisper transcription, in the cloud or on the local machine",
      "Pose detection runs in the browser; only landmarks go to the server",
      "Posture angles are corrected for camera aspect, and scoring uses only what the camera can see",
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
    tagline: "Answers questions from your notes, cites the source, and lets an agent edit them.",
    problem: "A chatbot that answers from your notes should show which note and heading each answer came from.",
    description: [
      "SecondBrain is a notes assistant over a folder of Markdown files. It uses RAG, retrieval-augmented generation: the system first finds the relevant passages in your notes, then asks a language model to answer from those passages. Retrieval mixes sentence embeddings, vectors that capture meaning, with BM25, a keyword ranking method, and a cross-encoder that re-scores the top hits. Every answer cites the note and heading it came from.",
      "The same engine drives a Streamlit web app and an MCP server for Claude Desktop. MCP, the Model Context Protocol, is a standard that lets a model call tools. Through those tools an agent can search, create, tag, and link notes, find orphans and duplicates, and pull out action items. The model can be Groq in the cloud or Ollama on your own machine. Embeddings can optionally be stored in Supabase pgvector, a Postgres extension for vector search.",
    ],
    highlights: [
      "Hybrid retrieval: embeddings plus BM25, then a cross-encoder rerank",
      "Every answer is cited as [note › heading]",
      "MCP tools to search, write, tag, link, and merge notes",
      "Groq or Ollama, switched in the config",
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
    tagline: "A* pathfinding that redraws the route when traffic moves.",
    problem: "A route planned once goes stale as soon as the cars around it move.",
    description: [
      "Autopilot plans routes on a 2D grid that can change while the search is running. It uses A*, a pathfinding algorithm that walks toward the goal using the cost so far plus an estimate of the remaining distance. I compared it with Dijkstra, which explores without that estimate, on runtime and on how many grid cells each search opened, across several random seeds and grid sizes.",
      "When an obstacle moves, the planner updates its heuristic and recomputes the route around it. Pygame draws the simulation. The pathfinding core is also wrapped in a FastAPI service, so another program can ask for a route over HTTP.",
    ],
    highlights: [
      "A* navigation on 2D grids that change while the search runs",
      "Benchmarked against Dijkstra across seeds and grid sizes",
      "Routes are recomputed around moving obstacles",
      "The pathfinding core is exposed through FastAPI",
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
    summary: "You paste a job description. The agent scores how well you fit, then drafts a resume, a cover letter, and outreach messages for that role.",
    stack: "Python, Ollama, Gemini, Groq",
    href: "https://github.com/rohanuntawale/AI-Job-Agent",
  },
  {
    title: "Doceeto",
    summary: "A healthcare app with three sides: a patient app, a doctor cockpit, and an ops console. It covers emergencies, consults, and medicine orders.",
    stack: "Next.js, TypeScript, PostgreSQL",
    href: "https://github.com/rohanuntawale/Doceeto",
    live: "https://doceeto.vercel.app",
  },
  {
    title: "Face Mario",
    summary: "A six-level platformer in a single HTML file. The player character is a photo of you.",
    stack: "HTML, JavaScript",
    href: "https://github.com/rohanuntawale/face-mario",
  },
];
