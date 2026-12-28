/** Facts from the VanniKawachh repository (github.com/SV-1411/drone), shown on the landing-page drone. */

export type DronePartId =
  | "pixhawk"
  | "pi"
  | "gps"
  | "camera"
  | "motor"
  | "esc"
  | "battery"
  | "frame";

export interface DronePart {
  id: DronePartId;
  name: string;
  role: string;
}

export const droneParts: DronePart[] = [
  {
    id: "pixhawk",
    name: "Pixhawk 2.4.8",
    role: "Flight controller running ArduPilot. Stabilises the drone and flies each commanded waypoint.",
  },
  {
    id: "pi",
    name: "Raspberry Pi 4B",
    role: "Companion computer. Runs the Python mission executor and talks to the Pixhawk over MAVLink.",
  },
  {
    id: "gps",
    name: "M8N GPS + compass",
    role: "Sits on a mast clear of motor interference. Supplies position and heading to reach the incident.",
  },
  {
    id: "camera",
    name: "Pi Camera Module 3",
    role: "Fixed evidence camera, aimed down and forward. Records video while the drone hovers over the spot.",
  },
  {
    id: "motor",
    name: "A2212 1000 KV motors",
    role: "Four brushless motors driving two-blade propellers in an X layout.",
  },
  {
    id: "esc",
    name: "SimonK 30 A ESCs",
    role: "One speed controller per arm, turning the Pixhawk's signals into motor power.",
  },
  {
    id: "battery",
    name: "3S 2200 mAh LiPo",
    role: "Powers the aircraft. The failsafe returns home at 20% and lands at 10%.",
  },
  {
    id: "frame",
    name: "F450 frame",
    role: "450 mm quad frame with red front arms, white rear arms and foam-ball landing feet.",
  },
];

export type MissionStageId =
  | "ARMING"
  | "TAKEOFF"
  | "ENROUTE"
  | "HOVERING"
  | "RTL"
  | "LANDED";

export interface MissionStage {
  id: MissionStageId;
  label: string;
  /** Seconds this stage lasts in the landing-page animation. */
  duration: number;
  detail: string;
  part: DronePartId;
}

export const missionStages: MissionStage[] = [
  {
    id: "ARMING",
    label: "Arm",
    duration: 3,
    detail: "A verified distress alert arrives. The Pi confirms GPS lock and arms the Pixhawk.",
    part: "pi",
  },
  {
    id: "TAKEOFF",
    label: "Takeoff",
    duration: 4,
    detail: "Climbs to the 15 m cruise altitude.",
    part: "motor",
  },
  {
    id: "ENROUTE",
    label: "En route",
    duration: 8,
    detail: "Flies to the incident's GPS coordinates at 8 m/s, inside a geofence.",
    part: "gps",
  },
  {
    id: "HOVERING",
    label: "Hover",
    duration: 6,
    detail: "Holds over the spot while the camera records evidence.",
    part: "camera",
  },
  {
    id: "RTL",
    label: "Return",
    duration: 8,
    detail: "Returns to launch. Low battery, link loss or a geofence breach trigger this too.",
    part: "pixhawk",
  },
  {
    id: "LANDED",
    label: "Land",
    duration: 4,
    detail: "Lands and disarms before the next queued mission can start.",
    part: "frame",
  },
];

export const droneStack = ["Python", "ArduPilot", "MAVLink", "DroneKit", "FastAPI", "React"];

export const droneSummary =
  "A women's safety drone dispatched when a distress call is detected and verified.";

export const droneRole = "My part: coding and hardware–software integration.";
