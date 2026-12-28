import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { DronePartId } from "@/data/vannikawachh";

/** Procedural VanniKawachh F450, in metres. The nose points along +z. */
export interface DroneModel {
  group: THREE.Group;
  anchors: Record<DronePartId, THREE.Object3D>;
  spin: (dt: number, throttle: number) => void;
  setRecording: (on: boolean, t: number) => void;
  highlight: (id: DronePartId | null) => void;
  dispose: () => void;
}

const ARM_R = 0.159;

function labelTexture(text: string, bg: string, fg: string, w = 256, h = 128) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.font = `600 ${Math.round(h * 0.28)}px sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, w / 2, h / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function blurTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  grad.addColorStop(0, "rgba(10,10,12,0.5)");
  grad.addColorStop(0.75, "rgba(30,32,38,0.28)");
  grad.addColorStop(0.96, "rgba(150,160,175,0.32)");
  grad.addColorStop(1, "rgba(150,160,175,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** F450 arm: a tapered beam with triangular lightening holes, running along +x. */
function armGeometry() {
  const len = 0.2;
  const s = new THREE.Shape();
  s.moveTo(0, -0.02);
  s.lineTo(len - 0.02, -0.011);
  s.absarc(len, 0, 0.02, Math.PI * 1.2, Math.PI * 0.8, false);
  s.lineTo(0, 0.02);
  s.lineTo(0, -0.02);
  for (let i = 0; i < 5; i++) {
    const x0 = 0.035 + i * 0.026;
    const x1 = x0 + 0.021;
    const hw = 0.0115 - i * 0.0012;
    const hole = new THREE.Path();
    if (i % 2 === 0) {
      hole.moveTo(x0, -hw);
      hole.lineTo(x1, -hw);
      hole.lineTo(x0, hw);
    } else {
      hole.moveTo(x1, hw);
      hole.lineTo(x0, hw);
      hole.lineTo(x1, -hw);
    }
    s.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSize: 0.0015,
    bevelThickness: 0.0015,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0.025, -0.008, 0);
  return geo;
}

function plateGeometry(size: number) {
  const h = size / 2;
  const c = 0.018;
  const s = new THREE.Shape();
  s.moveTo(-h + c, -h);
  s.lineTo(h - c, -h);
  s.lineTo(h, -h + c);
  s.lineTo(h, h - c);
  s.lineTo(h - c, h);
  s.lineTo(-h + c, h);
  s.lineTo(-h, h - c);
  s.lineTo(-h, -h + c);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function bladeGeometry(dir: number) {
  const s = new THREE.Shape();
  s.moveTo(0.006, -0.006);
  s.bezierCurveTo(0.04, -0.016, 0.09, -0.012, 0.125, -0.002);
  s.quadraticCurveTo(0.128, 0.002, 0.122, 0.004);
  s.bezierCurveTo(0.08, 0.008, 0.04, 0.01, 0.006, 0.006);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.0016,
    bevelEnabled: true,
    bevelSize: 0.0006,
    bevelThickness: 0.0006,
    bevelSegments: 1,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const twist = 0.35 * (1 - x / 0.13) * dir;
    pos.setY(i, pos.getY(i) + z * twist);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Bakes static meshes that share a material into one draw call each. */
function mergeStatic(root: THREE.Object3D, skip: Set<THREE.Object3D>, retired: Set<THREE.BufferGeometry>) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const buckets = new Map<THREE.Material, THREE.Mesh[]>();
  const visit = (o: THREE.Object3D) => {
    for (const c of o.children) {
      if (skip.has(c)) continue;
      if (c instanceof THREE.Mesh && !Array.isArray(c.material)) {
        const list = buckets.get(c.material) ?? [];
        list.push(c);
        buckets.set(c.material, list);
      }
      visit(c);
    }
  };
  visit(root);
  const m = new THREE.Matrix4();
  for (const [material, meshes] of buckets) {
    if (meshes.length < 2) continue;
    const geos = meshes.map((mesh) => {
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      for (const name of Object.keys(g.attributes)) {
        if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
      }
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.clearGroups();
      g.applyMatrix4(m.multiplyMatrices(inv, mesh.matrixWorld));
      return g;
    });
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    for (const mesh of meshes) {
      mesh.removeFromParent();
      retired.add(mesh.geometry);
    }
    root.add(new THREE.Mesh(merged, material));
  }
}

export function buildDroneModel(): DroneModel {
  const group = new THREE.Group();
  const textures: THREE.Texture[] = [];
  const partMats = new Map<DronePartId, THREE.MeshStandardMaterial[]>();

  const shared = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (
    color: number,
    roughness = 0.5,
    metalness = 0,
    extra: THREE.MeshStandardMaterialParameters = {},
  ) => {
    if (Object.keys(extra).length) return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    const key = `${color}-${roughness}-${metalness}`;
    let m = shared.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      shared.set(key, m);
    }
    return m;
  };

  const partMat = (id: DronePartId, base: THREE.MeshStandardMaterial) => {
    const m = base.clone();
    const list = partMats.get(id) ?? [];
    list.push(m);
    partMats.set(id, list);
    return m;
  };

  const mesh = (
    geo: THREE.BufferGeometry,
    m: THREE.Material | THREE.Material[],
    x = 0,
    y = 0,
    z = 0,
    parent: THREE.Object3D = group,
  ) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number, r = 0.0015) =>
    new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2));
  const cyl = (rt: number, rb: number, h: number, seg = 24) =>
    new THREE.CylinderGeometry(rt, rb, h, seg);

  const wire = (pts: [number, number, number][], color: number, r = 0.0014) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(curve, 24, r, 6), mat(color, 0.6));
  };

  const anchor = (x: number, y: number, z: number) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    group.add(o);
    return o;
  };

  const red = partMat("frame", mat(0xc8202a, 0.38));
  const white = partMat("frame", mat(0xe9e6dc, 0.42));
  const plate = mat(0x15171b, 0.45, 0.2);
  const gold = mat(0xd4a640, 0.3, 0.9);
  const steel = mat(0xb8bec6, 0.3, 0.9);
  const black = mat(0x111215, 0.4, 0.1);
  const foam = mat(0xf2c200, 0.92);
  const tape = mat(0xc9a66b, 0.8);
  const motorMat = partMat("motor", mat(0xc8a04a, 0.28, 0.85));
  const escMat = partMat("esc", mat(0x1f3f8f, 0.45, 0.1));
  const propMat = mat(0x16181c, 0.28, 0.2);

  // Centre plates and standoffs
  mesh(plateGeometry(0.12), plate, 0, -0.012, 0);
  mesh(plateGeometry(0.1), plate, 0, 0.012, 0);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    mesh(cyl(0.0025, 0.0025, 0.024, 8), gold, x * 0.035, 0.001, z * 0.035);
  }

  const arm = armGeometry();
  const blur = blurTexture();
  textures.push(blur);
  const blurMat = new THREE.MeshBasicMaterial({
    map: blur,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const blades = [bladeGeometry(1), bladeGeometry(-1)];
  const rotors: { rotor: THREE.Group; dir: number }[] = [];

  const corners: [number, number][] = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  corners.forEach(([sx, sz], i) => {
    const mx = sx * ARM_R;
    const mz = sz * ARM_R;
    const pivot = new THREE.Group();
    pivot.rotation.y = Math.atan2(-mz, mx);
    group.add(pivot);

    mesh(arm, sz > 0 ? red : white, 0, 0, 0, pivot);
    mesh(box(0.012, 0.021, 0.034), tape, 0.11, 0, 0, pivot);

    // ESC strapped under the arm
    mesh(box(0.045, 0.008, 0.024), escMat, 0.075, -0.014, 0, pivot);
    for (const k of [-1, 0, 1]) {
      const w = wire([[0.098, -0.014, k * 0.006], [0.15, -0.013, k * 0.005], [0.215, -0.004, k * 0.004]], 0x1a1a1a, 0.0012);
      pivot.add(w);
    }

    // Motor
    mesh(cyl(0.014, 0.014, 0.006), steel, mx, 0.013, mz);
    mesh(cyl(0.0145, 0.0145, 0.022), motorMat, mx, 0.027, mz);
    mesh(cyl(0.011, 0.0145, 0.005), steel, mx, 0.0405, mz);
    mesh(cyl(0.0025, 0.0025, 0.014, 10), steel, mx, 0.048, mz);

    // Propeller
    const dir = i === 0 || i === 3 ? 1 : -1;
    const rotor = new THREE.Group();
    rotor.position.set(mx, 0.05, mz);
    rotor.rotation.y = i * 0.8;
    group.add(rotor);
    const bg = blades[dir > 0 ? 0 : 1];
    mesh(bg, propMat, 0, 0, 0, rotor);
    mesh(bg, propMat, 0, 0, 0, rotor).rotation.y = Math.PI;
    mesh(cyl(0.006, 0.007, 0.008, 16), propMat, 0, 0.001, 0, rotor);
    mesh(cyl(0.003, 0.004, 0.006, 6), steel, 0, 0.007, 0, rotor);
    rotors.push({ rotor, dir });
    const disc = mesh(new THREE.CircleGeometry(0.127, 48), blurMat, mx, 0.051, mz);
    disc.rotation.x = -Math.PI / 2;

    // Foam-ball landing foot
    mesh(cyl(0.004, 0.004, 0.02, 10), black, mx, -0.018, mz);
    const ball = mesh(new THREE.SphereGeometry(0.036, 32, 24), foam, mx, -0.058, mz);
    ball.scale.y = 0.96;
    const strap = mesh(new THREE.TorusGeometry(0.0362, 0.0013, 6, 48), black, mx, -0.058, mz);
    strap.rotation.y = Math.atan2(mz, mx);
  });

  // Pixhawk on the top plate
  const pixhawk = partMat("pixhawk", mat(0x1b1d22, 0.4, 0.15));
  mesh(box(0.05, 0.016, 0.082, 0.004), pixhawk, 0, 0.024, 0.004);
  const phTex = labelTexture("Pixhawk", "#1b1d22", "#e8e8e8");
  textures.push(phTex);
  const phTop = mesh(new THREE.PlaneGeometry(0.04, 0.02), mat(0xffffff, 0.4, 0, { map: phTex }), 0, 0.0322, 0.012);
  phTop.rotation.x = -Math.PI / 2;
  const statusLed = new THREE.MeshStandardMaterial({ color: 0x6ee7b7, emissive: 0x6ee7b7, emissiveIntensity: 2 });
  mesh(new THREE.SphereGeometry(0.0025, 10, 8), statusLed, 0.016, 0.032, 0.036);
  for (let k = 0; k < 6; k++) {
    mesh(box(0.004, 0.004, 0.006, 0.0005), mat(0xeeeeee, 0.5), -0.017 + k * 0.0068, 0.024, -0.039);
  }

  // GPS mast at the rear
  const gps = partMat("gps", mat(0x18191d, 0.35, 0.2));
  const gx = -0.022;
  const gz = -0.04;
  mesh(cyl(0.008, 0.009, 0.01), black, gx, 0.02, gz);
  mesh(cyl(0.003, 0.003, 0.1, 12), black, gx, 0.072, gz);
  const puck = mesh(new THREE.SphereGeometry(0.03, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), gps, gx, 0.124, gz);
  puck.scale.y = 0.38;
  mesh(cyl(0.03, 0.028, 0.006, 32), gps, gx, 0.121, gz);
  const gpsTex = labelTexture("M8N", "#18191d", "#d8d8d8");
  textures.push(gpsTex);
  const gpsTop = mesh(new THREE.PlaneGeometry(0.024, 0.012), mat(0xffffff, 0.4, 0, { map: gpsTex }), gx, 0.1356, gz);
  gpsTop.rotation.x = -Math.PI / 2;
  wire([[gx, 0.118, gz], [gx + 0.012, 0.09, gz - 0.008], [gx + 0.006, 0.05, gz + 0.006], [-0.01, 0.026, -0.04]], 0x222222, 0.0016);

  // Battery under the centre
  const battery = partMat("battery", mat(0x23314f, 0.45, 0.1));
  mesh(box(0.036, 0.026, 0.1, 0.004), battery, -0.018, -0.03, -0.012);
  mesh(box(0.038, 0.028, 0.012, 0.002), black, -0.018, -0.03, -0.012);
  wire([[-0.018, -0.03, -0.062], [-0.03, -0.02, -0.075], [-0.02, -0.01, -0.05]], 0xb3202a, 0.002);
  mesh(box(0.008, 0.008, 0.014), mat(0xe0b000, 0.4), -0.03, -0.02, -0.075);

  // Raspberry Pi 4B beside the battery
  const pcb = partMat("pi", mat(0x1d7a3e, 0.5, 0.1));
  const px = 0.03;
  const py = -0.026;
  mesh(box(0.056, 0.002, 0.085, 0.0008), pcb, px, py, -0.005);
  mesh(box(0.015, 0.003, 0.015, 0.0005), steel, px - 0.004, py - 0.0025, 0.008);
  for (const k of [-0.016, 0.002, 0.018]) {
    mesh(box(0.014, 0.013, 0.017, 0.001), steel, px + k, py - 0.0075, -0.04);
  }
  mesh(box(0.005, 0.006, 0.05, 0.0005), black, px + 0.024, py - 0.004, 0.008);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    mesh(cyl(0.0018, 0.0018, 0.012, 8), gold, px + x * 0.024, -0.019, -0.005 + z * 0.03);
  }
  // MAVLink harness from the Pi to the Pixhawk
  wire([[px + 0.024, py, 0.03], [0.07, -0.005, 0.03], [0.05, 0.03, 0.02], [0.025, 0.024, 0.01]], 0xe8a33d, 0.0013);

  // Pi Camera Module 3 on the nose, tilted down and forward
  const cam = new THREE.Group();
  cam.position.set(0, -0.016, 0.078);
  cam.scale.setScalar(1.3);
  cam.rotation.x = 0.45;
  group.add(cam);
  const camPcb = partMat("camera", mat(0x1f7a45, 0.5, 0.1));
  mesh(box(0.026, 0.024, 0.002, 0.0008), camPcb, 0, 0, 0, cam);
  mesh(box(0.011, 0.011, 0.006, 0.001), black, 0, 0, 0.004, cam);
  const lens = mesh(cyl(0.0042, 0.0045, 0.005), black, 0, 0, 0.009, cam);
  lens.rotation.x = Math.PI / 2;
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0a1a33, roughness: 0.05, metalness: 0.6, emissive: 0x1d4e89, emissiveIntensity: 0.6 });
  const glass = mesh(cyl(0.003, 0.003, 0.001), glassMat, 0, 0, 0.0118, cam);
  glass.rotation.x = Math.PI / 2;
  const recMat = new THREE.MeshStandardMaterial({ color: 0x551111, emissive: 0xff2a2a, emissiveIntensity: 0 });
  mesh(new THREE.SphereGeometry(0.0018, 8, 8), recMat, 0.009, 0.008, 0.002, cam);
  mesh(box(0.03, 0.004, 0.026), black, 0, -0.012, 0.066);
  const ribbon = mesh(box(0.012, 0.0008, 0.04, 0.0003), mat(0xd9d4c7, 0.6), 0.012, -0.02, 0.05);
  ribbon.rotation.y = -0.4;

  // Receiver antenna
  wire([[0.03, 0.016, -0.03], [0.05, 0.04, -0.05], [0.06, 0.07, -0.06]], 0x333333, 0.001);

  const anchors: Record<DronePartId, THREE.Object3D> = {
    pixhawk: anchor(0.012, 0.034, 0.03),
    pi: anchor(px + 0.02, py - 0.008, 0.02),
    gps: anchor(gx, 0.136, gz),
    camera: anchor(0, -0.022, 0.094),
    motor: anchor(ARM_R, 0.03, ARM_R),
    esc: anchor(-0.053, -0.016, 0.053),
    battery: anchor(-0.036, -0.035, -0.03),
    frame: anchor(-0.1, 0.01, -0.1),
  };

  const retired = new Set<THREE.BufferGeometry>();
  for (const r of rotors) mergeStatic(r.rotor, new Set(), retired);
  mergeStatic(group, new Set(rotors.map((r) => r.rotor)), retired);
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) retired.delete(o.geometry);
  });
  retired.forEach((g) => g.dispose());

  let lit: DronePartId | null = null;

  return {
    group,
    anchors,
    spin(dt, throttle) {
      for (const r of rotors) r.rotor.rotation.y += r.dir * dt * (4 + throttle * 38);
      blurMat.opacity = throttle * 0.7;
    },
    setRecording(on, t) {
      recMat.emissiveIntensity = on && Math.sin(t * 6) > -0.3 ? 3 : 0;
      statusLed.emissiveIntensity = 1.5 + Math.sin(t * 3) * 0.8;
    },
    highlight(id) {
      if (id === lit) return;
      if (lit) for (const m of partMats.get(lit) ?? []) m.emissive.setHex(0x000000);
      if (id) {
        for (const m of partMats.get(id) ?? []) {
          m.emissive.setHex(0xd93a2b);
          m.emissiveIntensity = 0.22;
        }
      }
      lit = id;
    },
    dispose() {
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      group.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          geos.add(o.geometry);
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m));
        }
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
