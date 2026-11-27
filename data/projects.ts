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
    title: "VanniKawachh — Autonomous Drone",
    category: "Robotics · Computer Vision · Embedded",
    tagline: "A fully autonomous quadrotor with onboard vision and precise control.",
    description: [
      "VanniKawachh is an autonomous drone platform built around a Pixhawk 6C flight controller and a Raspberry Pi 4 companion computer. The system runs PX4 firmware with custom MAVLink modules for precision landing, obstacle avoidance, and mission planning.",
      "The computer vision stack uses a downward-facing global shutter camera with OpenCV for ArUco marker detection and optical flow, enabling GPS-denied navigation and precision landing on moving platforms. A custom ROS 2 bridge connects the companion computer to the flight controller for real-time setpoint streaming and telemetry.",
      "The airframe is a custom carbon-fiber quadrotor (330mm wheelbase) with T-Motor MN2206 motors, 9-inch props, and a 4S LiPo. Structural analysis was validated in Fusion 360 with FEA for vibration modes. The entire stack — firmware, vision, ROS 2 nodes, and ground station UI — is open source.",
    ],
    highlights: [
      "PX4 + ROS 2 architecture with MAVLink custom messages",
      "ArUco-based precision landing (±5 cm accuracy) and optical flow GPS-denied hold",
      "Custom carbon-fiber airframe with FEA-validated vibration damping",
      "Onboard Raspberry Pi 4 running OpenCV vision pipeline at 30 FPS",
      "Open source: firmware, vision nodes, ROS 2 bridge, and QGroundControl config",
    ],
    stack: ["C++", "Python", "PX4", "ROS 2", "MAVLink", "OpenCV", "Raspberry Pi", "Carbon Fiber"],
    linkedTo: ["AI & Machine Learning", "Robotics & Embedded", "Computer Vision"],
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
