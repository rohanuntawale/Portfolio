import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildDroneModel } from "@/components/drone/drone-model";
import type { Stage } from "@/components/stage/stage";
import { droneParts, type DronePartId } from "@/data/vannikawachh";
import { MISSION_LENGTH, sampleMission, stageStart } from "@/lib/drone-mission";

const SPREAD = 0.18;
const GROUND = -0.2;
const LIFT = 0.12;

function scenePos(t: number, out: THREE.Vector3) {
  const s = sampleMission(t);
  return out.set(s.x * SPREAD, GROUND + 0.095 + s.y * LIFT, s.z * SPREAD);
}

export interface DroneSceneOptions {
  time: { current: number };
  active: { current: DronePartId };
  markers: { current: Partial<Record<DronePartId, HTMLButtonElement | null>> };
  onTelemetry: (t: number) => void;
}

export function createDroneScene(stage: Stage, el: HTMLElement, o: DroneSceneOptions) {
  const low = stage.quality === "low";
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1422);

  let env: THREE.WebGLRenderTarget | null = null;
  if (!low) {
    const pmrem = new THREE.PMREMGenerator(stage.renderer);
    const room = new RoomEnvironment();
    env = pmrem.fromScene(room, 0.04, 0.1, 100, { size: 128 });
    scene.environment = env.texture;
    scene.environmentIntensity = 0.8;
    room.dispose();
    pmrem.dispose();
  }

  const key = new THREE.DirectionalLight(0xfff1e0, low ? 3 : 2.4);
  key.position.set(1, 2, 1.5);
  const rim = new THREE.DirectionalLight(0x9fb4e8, 1.8);
  rim.position.set(-1.5, 0.8, -1.5);
  const fill = new THREE.HemisphereLight(0xcfe3ff, 0x1a1f2e, low ? 1.8 : 0.8);
  scene.add(key, rim, fill);

  const model = buildDroneModel();
  const craft = new THREE.Group();
  craft.rotation.order = "YXZ";
  craft.add(model.group);
  scene.add(craft);

  const extras: THREE.Object3D[] = [];
  const add = <T extends THREE.Object3D>(obj: T) => {
    scene.add(obj);
    extras.push(obj);
    return obj;
  };

  // Trackside ground grid.
  const gridPts: number[] = [];
  for (let i = -8; i <= 8; i++) {
    const v = i * 0.08;
    gridPts.push(v, GROUND, -0.64, v, GROUND, 0.64, -0.64, GROUND, v, 0.64, GROUND, v);
  }
  const gridGeo = new THREE.BufferGeometry();
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPts, 3));
  add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: 0xece6d6, transparent: true, opacity: 0.08, depthWrite: false })));

  const flat = (geo: THREE.BufferGeometry, color: number, opacity: number) => {
    const m = add(
      new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
      ),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = GROUND;
    return m;
  };
  const routePts: THREE.Vector3[] = [];
  for (let t = stageStart(2); t <= stageStart(5); t += 0.25) {
    const p = scenePos(t, new THREE.Vector3());
    p.y = GROUND;
    routePts.push(p);
  }
  const route = add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(routePts),
      new THREE.LineDashedMaterial({ color: 0xa3abba, dashSize: 0.012, gapSize: 0.01, transparent: true, opacity: 0.45 }),
    ),
  );
  route.computeLineDistances();

  const home = scenePos(0, new THREE.Vector3());
  const target = scenePos(stageStart(3), new THREE.Vector3());
  flat(new THREE.RingGeometry(0.05, 0.056, 48), 0x8fbf7a, 0.6).position.set(home.x, GROUND, home.z);
  const beacon = flat(new THREE.RingGeometry(0.04, 0.047, 48), 0xe5483a, 0.7);
  beacon.position.set(target.x, GROUND, target.z);
  flat(new THREE.CircleGeometry(0.012, 24), 0xe5483a, 0.8).position.set(target.x, GROUND, target.z);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 64;
  const g = shadowCanvas.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,0.6)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = add(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), shadowMat));
  shadow.rotation.x = -Math.PI / 2;

  const bounds = new THREE.Box3();
  const tmp = new THREE.Vector3();
  const corners: THREE.Vector3[] = [];
  for (let t = 0; t < MISSION_LENGTH; t += 0.5) {
    scenePos(t, tmp);
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2;
      corners.push(new THREE.Vector3(tmp.x + Math.cos(ang) * 0.35, tmp.y + 0.05, tmp.z + Math.sin(ang) * 0.35));
    }
    corners.push(new THREE.Vector3(tmp.x, tmp.y + 0.14, tmp.z), new THREE.Vector3(tmp.x, tmp.y - 0.1, tmp.z));
  }
  bounds.setFromPoints(corners);
  const center = bounds.getCenter(new THREE.Vector3());

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
  const viewDir = new THREE.Vector3(0, 0.42, 1).normalize();
  const projected = new THREE.Vector3();
  let w = 1;
  let h = 1;
  let sinceUi = 0;

  const remove = stage.add({
    el,
    scene,
    camera,
    resize: (nw, nh) => {
      w = nw;
      h = nh;
      camera.updateProjectionMatrix();
      let dist = 0.8;
      for (let i = 0; i < 40; i++) {
        camera.position.copy(center).addScaledVector(viewDir, dist);
        camera.lookAt(center);
        camera.updateMatrixWorld();
        let worst = 0;
        for (const c of corners) {
          projected.copy(c).project(camera);
          worst = Math.max(worst, Math.abs(projected.x), Math.abs(projected.y));
        }
        if (worst <= 0.95) break;
        dist *= 1 + (worst - 0.95) * 0.6 + 0.005;
      }
    },
    update: (dt) => {
      const still = stage.still;
      o.time.current += dt;
      const t = o.time.current;
      const s = sampleMission(t);
      const air = still ? 0 : Math.min(1, s.y * 3);
      scenePos(t, craft.position);
      craft.position.y += Math.sin(t * 2.1) * 0.006 * air;
      const sway = Math.sin(t * 1.3) * 0.025 * air;
      craft.rotation.set(s.pitch + sway, s.yaw, s.roll + sway * 0.6);
      shadow.position.set(craft.position.x, GROUND + 0.001, craft.position.z);
      shadowMat.opacity = 0.9 - s.y * 0.5;
      const pulse = still ? 0.5 : (t * 0.8) % 1;
      beacon.scale.setScalar(1 + pulse * 0.8);
      (beacon.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - pulse);
      model.spin(dt, s.throttle);
      model.setRecording(s.stage.id === "HOVERING", still ? 0.2 : t);
      model.highlight(o.active.current);
      sinceUi += dt;
      if (sinceUi > 0.25) {
        sinceUi = 0;
        o.onTelemetry(t);
      }
    },
    after: () => {
      for (const part of droneParts) {
        const m = o.markers.current[part.id];
        if (!m) continue;
        model.anchors[part.id].getWorldPosition(projected).project(camera);
        const x = (projected.x * 0.5 + 0.5) * w;
        const y = (-projected.y * 0.5 + 0.5) * h;
        m.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        if (m.style.visibility !== "visible") m.style.visibility = "visible";
        const side = x > w * 0.55 ? "left" : "right";
        if (m.dataset.side !== side) m.dataset.side = side;
        const below = y < 40 ? "true" : "false";
        if (m.dataset.below !== below) m.dataset.below = below;
      }
    },
  });

  return () => {
    remove();
    model.dispose();
    for (const obj of extras) {
      const m = obj as THREE.Mesh;
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    shadowTex.dispose();
    env?.dispose();
  };
}
