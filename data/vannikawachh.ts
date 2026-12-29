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
    role: "The flight controller. It runs ArduPilot, keeps the drone stable, and flies each commanded waypoint.",
  },
  {
    id: "pi",
    name: "Raspberry Pi 4B",
    role: "The companion computer. It runs the Python mission code and talks to the Pixhawk over MAVLink, the drone command protocol.",
  },
  {
    id: "gps",
    name: "M8N GPS + compass",
    role: "Mounted on a mast, away from motor noise. It gives position and heading so the drone can reach the incident.",
  },
  {
    id: "camera",
    name: "Pi Camera Module 3",
    role: "A fixed evidence camera, aimed down and forward. It records video while the drone hovers over the spot.",
  },
  {
    id: "motor",
    name: "A2212 1000 KV motors",
    role: "Four brushless motors spinning two-blade propellers in an X layout.",
  },
  {
    id: "esc",
    name: "SimonK 30 A ESCs",
    role: "One electronic speed controller per arm. Each one turns the Pixhawk's signals into motor power.",
  },
  {
    id: "battery",
    name: "3S 2200 mAh LiPo",
    role: "The flight battery. At 20% the failsafe returns home. At 10% it lands.",
  },
  {
    id: "frame",
    name: "F450 frame",
    role: "A 450 mm quad frame with red front arms, white rear arms, and foam-ball landing feet.",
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
    detail: "A verified distress alert arrives. The Pi waits for a GPS lock, then arms the Pixhawk.",
    part: "pi",
  },
  {
    id: "TAKEOFF",
    label: "Takeoff",
    duration: 4,
    detail: "The drone climbs to the 15 m cruise altitude.",
    part: "motor",
  },
  {
    id: "ENROUTE",
    label: "En route",
    duration: 8,
    detail: "It flies to the incident GPS point at 8 m/s, staying inside a geofence.",
    part: "gps",
  },
  {
    id: "HOVERING",
    label: "Hover",
    duration: 6,
    detail: "It holds over the spot while the camera records evidence.",
    part: "camera",
  },
  {
    id: "RTL",
    label: "Return",
    duration: 8,
    detail: "It flies back to launch. Low battery, a lost radio link, or a geofence breach also trigger this.",
    part: "pixhawk",
  },
  {
    id: "LANDED",
    label: "Land",
    duration: 4,
    detail: "It lands and disarms. The next queued mission can start after that.",
    part: "frame",
  },
];

export const droneStack = ["Python", "ArduPilot", "MAVLink", "DroneKit", "FastAPI", "React"];

export const droneSummary =
  "A women's safety drone that launches after a distress call is heard and checked.";

export const droneRole = "My part: coding and hardware–software integration.";
