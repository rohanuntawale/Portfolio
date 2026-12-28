export interface Project {
  id: string;
  index: string;
  title: string;
  category: string;
  tagline: string;
  description: string[];
  highlights: string[];
  stack: string[];
  /** Relates the project to skill areas — rendered as wiki-links. */
  linkedTo: string[];
  href: string; // per user request: cards point to the GitHub profile
}

const GITHUB = "https://github.com/rohanuntawale";

export const projects: Project[] = [
  {
    id: "secondbrain",
    index: "01",
    title: "SecondBrain",
    category: "AI · RAG + MCP Agent",
    tagline: "A knowledge assistant that reads your notes — and acts on them.",
    description: [
      "A personal knowledge assistant over a vault of Markdown notes. Retrieval-augmented generation grounds every answer in the actual notes, with citations back to the source — no hallucinated answers about your own knowledge base.",
      "The same core brain is exposed two ways: a Streamlit web app for humans, and an MCP (Model Context Protocol) server that lets an AI agent like Claude Desktop act on the vault — creating notes, suggesting tags, adding wiki-links and finding orphaned pages. One provider switch flips the LLM between Groq in the cloud and a fully local Ollama model; retrieval keeps working even with no LLM configured at all.",
    ],
    highlights: [
      "RAG pipeline with vector index and cited answers",
      "MCP server — the agent can write, tag and link notes, not just read",
      "Streamlit UI and MCP share one core engine",
      "Groq (cloud) / Ollama (local, offline) provider switch",
    ],
    stack: ["Python", "RAG", "MCP", "LLM", "Streamlit", "Vector Search"],
    linkedTo: ["AI & Machine Learning", "Languages & Core CS"],
    href: GITHUB,
  },
  {
    id: "autopilot",
    index: "02",
    title: "Autopilot Dynamic Traffic Simulation",
    category: "AI · Autonomous Navigation",
    tagline: "A self-driving agent that plans its own route through traffic.",
    description: [
      "A 2D autonomous navigation system built around the A* pathfinding algorithm — an agent that plans and drives its own route through a dynamic environment, rendered in real time with Pygame.",
      "The architecture is deliberately modular: the pathfinding core, the simulation loop and the visual layer are separated so the system can grow into dynamic obstacles and live route re-planning without a rewrite. Path computation was profiled and optimized for large grid environments, cutting pathfinding cost by roughly 15% and keeping the simulation smooth as the world scales up.",
    ],
    highlights: [
      "A* pathfinding with optimized heuristics for large grids",
      "Real-time simulation & visualization loop in Pygame",
      "Modular architecture ready for dynamic obstacles and re-planning",
      "~15% improvement in pathfinding efficiency after optimization",
    ],
    stack: ["Python", "A* Search", "Pygame", "Algorithms"],
    linkedTo: ["Languages & Core CS", "AI & Machine Learning"],
    href: GITHUB,
  },
  {
    id: "vannikawachh",
    index: "03",
    title: "VanniKawachh — Distress-Response Drone",
    category: "AI · Audio ML · Autonomous Flight",
    tagline: "A women's safety system where a call for help dispatches a drone.",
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
    linkedTo: ["AI & Machine Learning", "Libraries & Frameworks", "Languages & Core CS"],
    href: "https://github.com/SV-1411/drone",
  },
  {
    id: "gesture",
    index: "04",
    title: "Hand Gesture Game Control",
    category: "Computer Vision · ML",
    tagline: "The camera becomes the controller.",
    description: [
      "A real-time hand-gesture recognition system that turns a plain webcam into a game controller. Live video streams are processed frame by frame with OpenCV; recognized gestures are classified and mapped directly to game controls for fully touchless play.",
      "The engineering focus was latency: image-processing and classification tuned until recognition felt instant, because a controller that lags is a controller nobody uses. Machine-learning techniques sharpen recognition accuracy across lighting conditions and hand positions.",
    ],
    highlights: [
      "Real-time gesture detection & classification on live video",
      "Gesture-to-control mapping for touchless game input",
      "Low-latency pipeline — responsiveness as a hard requirement",
      "Image processing + ML applied to boost recognition accuracy",
    ],
    stack: ["Python", "OpenCV", "Computer Vision", "Machine Learning"],
    linkedTo: ["AI & Machine Learning", "Libraries & Frameworks"],
    href: GITHUB,
  },
];
