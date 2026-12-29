import * as THREE from "three";
import { noise, seeded } from "./palette";

const LENGTH = 460;
const WATER = -3;

export function terrainHeight(x: number, z: number) {
  const side = Math.abs(x);
  const ridge = THREE.MathUtils.smoothstep(side, 22, 90);
  const n = noise(x * 0.035, z * 0.035) * 0.65 + noise(x * 0.09 + 10, z * 0.09) * 0.35;
  const shore = THREE.MathUtils.smoothstep(side, 14, 30);
  return WATER - 2 + shore * 3.2 + ridge * (10 + n * 42) + n * 1.5 * shore;
}

export function buildTerrain(low: boolean) {
  const geo = new THREE.PlaneGeometry(320, LENGTH, low ? 60 : 110, low ? 90 : 170);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, -LENGTH / 2 + 60);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const sand = new THREE.Color(0xd9a77a);
  const grass = new THREE.Color(0x3f8f6b);
  const rock = new THREE.Color(0x6a5a8a);
  const snow = new THREE.Color(0xf3e6f0);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = terrainHeight(x, z);
    pos.setY(i, y);
    if (y < WATER + 0.8) c.copy(sand);
    else if (y < 8) c.copy(grass).lerp(rock, THREE.MathUtils.smoothstep(y, 2, 8));
    else c.copy(rock).lerp(snow, THREE.MathUtils.smoothstep(y, 26, 40));
    c.offsetHSL(0, 0, (noise(x * 0.3, z * 0.3) - 0.5) * 0.08);
    c.toArray(colors, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  return new THREE.Mesh(flat, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
}

export function buildWater(low: boolean) {
  const geo = new THREE.PlaneGeometry(70, LENGTH, low ? 8 : 16, low ? 40 : 90);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, WATER, -LENGTH / 2 + 60);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x16306a) },
      uNight: { value: 0 },
      uSky: { value: new THREE.Color(0xff9a6b) },
      uFog: { value: new THREE.Color(0xff9a6b) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        w.y += sin(w.x * 0.4 + uTime) * 0.08 + sin(w.z * 0.3 + uTime * 0.8) * 0.1;
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uSky;
      uniform vec3 uFog;
      uniform float uNight;
      varying vec3 vWorld;
      void main() {
        vec3 v = normalize(cameraPosition - vWorld);
        float fres = pow(1.0 - max(v.y, 0.0), 3.0);
        vec2 q = vWorld.xz;
        float w1 = sin(q.y * 0.9 + uTime * 0.8 + sin(q.x * 0.35 + uTime * 0.3) * 2.0);
        float w2 = sin(q.x * 0.7 - uTime * 0.6 + q.y * 0.45);
        float w3 = sin((q.x + q.y) * 1.9 + uTime * 1.3 + w2);
        float ripple = (w1 + w2 + w3 * 0.6) / 5.2 + 0.5;
        vec3 deep = mix(uDeep, uDeep * 0.35, uNight);
        vec3 col = mix(deep, uSky, clamp(fres * 0.7 + (ripple - 0.5) * 0.05, 0.0, 1.0));
        float path = 1.0 - smoothstep(0.0, 10.0, abs(q.x - cameraPosition.x * 0.5 - 14.0));
        float glint = smoothstep(0.72, 0.95, ripple) * path * (1.0 - uNight * 0.7);
        col += uSky * glint * 0.25;
        float d = length(cameraPosition - vWorld);
        col = mix(col, uFog, smoothstep(60.0, 220.0, d));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(geo, mat);
}

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color() },
      uHorizon: { value: new THREE.Color() },
      uSun: { value: new THREE.Color(0xffd29a) },
      uSunDir: { value: new THREE.Vector3(0.02, 0.2, -1).normalize() },
      uNight: { value: 0 },
      uSunVis: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uSun;
      uniform vec3 uSunDir;
      uniform float uNight;
      uniform float uSunVis;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uTop, pow(h, 0.55));
        float s = max(dot(d, uSunDir), 0.0);
        vec3 sunCol = mix(uSun, vec3(0.6, 0.68, 1.0), uNight);
        float disc = mix(0.9985, 0.9994, uNight);
        col += uSunVis * sunCol * (pow(s, 8.0) * 0.35 * (1.0 - uNight * 0.85) + pow(s, 90.0) * 0.3 * (1.0 - uNight * 0.6) + smoothstep(disc, disc + 0.0003, s) * mix(1.2, 0.8, uNight));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), mat);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  return sky;
}

export function buildStars(low: boolean) {
  const rand = seeded(5);
  const n = low ? 500 : 1400;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rand() * Math.PI * 2;
    const v = 0.08 + rand() * 0.92;
    const r = 280;
    const s = Math.sqrt(1 - v * v);
    arr.set([Math.cos(u) * s * r, v * r, Math.sin(u) * s * r], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = -9;
  return pts;
}

function mergeParts(parts: THREE.BufferGeometry[]) {
  const positions: number[] = [];
  const normals: number[] = [];
  for (const part of parts) {
    const flat = part.index ? part.toNonIndexed() : part;
    const pos = flat.getAttribute("position");
    const nor = flat.getAttribute("normal");
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(nor.getX(i), nor.getY(i), nor.getZ(i));
    }
    if (flat !== part) flat.dispose();
    part.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

function foliageGeometry() {
  const tiers = [
    new THREE.ConeGeometry(1.05, 1.55, 7),
    new THREE.ConeGeometry(0.78, 1.35, 7),
    new THREE.ConeGeometry(0.48, 1.15, 7),
  ];
  tiers[0].translate(0, 1.55, 0);
  tiers[1].translate(0, 2.35, 0);
  tiers[2].translate(0, 3.15, 0);
  return mergeParts(tiers);
}

export function buildTrees(low: boolean) {
  const rand = seeded(11);
  const count = low ? 250 : 700;
  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.18, 1.15, 6);
  trunkGeo.translate(0, 0.55, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshLambertMaterial({ color: 0x6a4632, flatShading: true }), count);
  const foliage = new THREE.InstancedMesh(foliageGeometry(), new THREE.MeshLambertMaterial({ flatShading: true }), count);
  const group = new THREE.Group();
  group.add(trunks, foliage);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const c = new THREE.Color();
  let i = 0;
  let guard = 0;
  while (i < count && guard++ < count * 10) {
    const x = (rand() < 0.5 ? -1 : 1) * (24 + rand() * 50);
    const z = 50 - rand() * (LENGTH - 20);
    const y = terrainHeight(x, z);
    if (y < WATER + 1 || y > 14) continue;
    const k = 0.72 + rand() * 1.15;
    const lean = (rand() - 0.5) * 0.12;
    q.setFromEuler(new THREE.Euler(lean, rand() * Math.PI, lean * 0.6));
    const matrix = m.compose(p.set(x, y - 0.15, z), q, s.set(k, k * (0.85 + rand() * 0.55), k));
    trunks.setMatrixAt(i, matrix);
    foliage.setMatrixAt(i, matrix);
    foliage.setColorAt(i, c.setHSL(0.34 + rand() * 0.1, 0.42, 0.2 + rand() * 0.12));
    i++;
  }
  trunks.count = i;
  foliage.count = i;
  return group;
}

export function buildClouds(low: boolean) {
  const rand = seeded(3);
  const count = low ? 8 : 16;
  const puffs = 4;
  const mesh = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshLambertMaterial({ color: 0xfff1ea, flatShading: true, emissive: 0xa0606a, emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }),
    count * puffs,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const x = (i % 2 ? -1 : 1) * (45 + rand() * 70);
    const y = 50 + rand() * 20;
    const z = -20 - (i / count) * (LENGTH - 80) - rand() * 20;
    const k = 4 + rand() * 4;
    for (let j = 0; j < puffs; j++) {
      const r = k * (j === 1 || j === 2 ? 1 : 0.65);
      mesh.setMatrixAt(i * puffs + j, m.compose(p.set(x + (j - 1.5) * k * 1.1, y + (r - k * 0.65) * 0.6, z + (rand() - 0.5) * k), q, s.set(r * 1.3, r * 0.8, r)));
    }
  }
  return mesh;
}

/** Floating lanterns drifting along the valley. */
export function buildLanterns(low: boolean) {
  const rand = seeded(17);
  const count = low ? 40 : 110;
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0xffc27a }), count);
  const base: number[] = [];
  for (let i = 0; i < count; i++) base.push((rand() - 0.5) * 50, 2 + rand() * 22, 10 - rand() * 380, rand() * 6.28);
  const m = new THREE.Matrix4();
  mesh.frustumCulled = false;
  const update = (t: number, eye?: THREE.Vector3) => {
    for (let i = 0; i < count; i++) {
      const o = i * 4;
      const x = base[o] + Math.sin(t * 0.3 + base[o + 3]) * 0.8;
      const y = base[o + 1] + Math.sin(t * 0.5 + base[o + 3]) * 0.6;
      const z = base[o + 2];
      // Shrink lanterns that drift close to the camera.
      const k = eye ? THREE.MathUtils.smoothstep(Math.hypot(x - eye.x, y - eye.y, z - eye.z), 6, 16) : 1;
      m.makeScale(k, k, k).setPosition(x, y, z);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { mesh, update };
}
