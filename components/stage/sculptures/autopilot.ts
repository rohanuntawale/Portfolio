import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seeded } from "../palette";
import { glow, part, type Sculpture } from "./kit";

function hull(points: [number, number][], seg = 16) {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  g.rotateX(Math.PI / 2);
  return g;
}

function wing(shape: [number, number][], depth: number) {
  const s = new THREE.Shape(shape.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
  g.rotateX(Math.PI / 2);
  g.translate(0, depth / 2, 0);
  return g;
}

/** A fighter-style spaceship whose nose points along -z. */
function spaceship(color: number) {
  const ship = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.5, roughness: 0.4, emissive: 0x10131c });
  const dark = new THREE.MeshStandardMaterial({ color: 0x30364a, metalness: 0.5, roughness: 0.45, emissive: 0x0a0c12 });
  const trim = new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.35, emissive: color, emissiveIntensity: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0b1a33, metalness: 0.8, roughness: 0.1, emissive: 0x1d4e89, emissiveIntensity: 0.7 });

  // Fuselage, built along +z then flipped so the nose faces -z.
  const f = new THREE.Group();
  f.rotation.y = Math.PI;
  ship.add(f);
  const fus = part(f, hull([[0, -1.3], [0.32, -1.25], [0.42, -0.8], [0.42, 0.2], [0.3, 0.9], [0.12, 1.5], [0, 1.75]]), body);
  fus.scale.set(1.15, 0.75, 1);
  const cockpit = part(f, new THREE.SphereGeometry(0.3, 16, 10), glass, 0, 0.22, 0.45);
  cockpit.scale.set(0.8, 0.6, 1.9);
  part(f, new THREE.BoxGeometry(0.08, 0.06, 1.6), trim, 0, 0.3, -0.5);

  for (const s of [-1, 1]) {
    const w = part(f, wing([[0, -0.9], [1.5, -1.25], [1.5, -0.95], [0.25, 0.35], [0, 0.35]], 0.06), body, s * 0.25, -0.05, 0);
    w.scale.x = s;
    const stripe = part(f, wing([[0.2, -0.85], [1.3, -1.12], [1.3, -1.02], [0.2, -0.6]], 0.08), trim, s * 0.25, -0.05, 0);
    stripe.scale.x = s;
    const pod = part(f, hull([[0.12, -0.7], [0.2, -0.6], [0.2, 0.4], [0.1, 0.6], [0, 0.65]], 12), dark, s * 0.62, -0.05, -0.7);
    pod.scale.setScalar(1);
    part(f, new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), dark, s * 1.75, -0.05, -0.7).rotation.x = Math.PI / 2;
    part(f, new THREE.IcosahedronGeometry(0.06, 1), glow(s > 0 ? 0x8fd694 : 0xff7a59), s * 1.75, -0.05, -0.25);
    const fin = part(f, wing([[0, -0.5], [0.55, -0.75], [0.55, -0.55], [0, 0.1]], 0.05), trim, s * 0.3, 0.2, -0.6);
    fin.rotation.z = s * 1.1;
    fin.scale.x = s;
  }
  // Hull details.
  part(f, new THREE.BoxGeometry(0.5, 0.12, 0.7), dark, 0, 0.28, -0.75);
  for (const s of [-1, 1]) {
    part(f, new THREE.BoxGeometry(0.06, 0.12, 1.2), dark, s * 0.46, 0, -0.2);
    part(f, new THREE.CylinderGeometry(0.17, 0.2, 0.25, 14, 1, true), dark, s * 0.62, -0.05, -1.45).rotation.x = Math.PI / 2;
  }
  part(f, new THREE.CylinderGeometry(0.2, 0.24, 0.25, 14, 1, true), dark, 0, 0, -1.35).rotation.x = Math.PI / 2;
  // Engines and exhaust.
  const flames: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x3aa8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  for (const x of [-0.62, 0, 0.62]) {
    const z = x === 0 ? -1.42 : -1.52;
    part(f, new THREE.CircleGeometry(0.12, 16), glow(0x8fd8ff), x, x === 0 ? 0 : -0.05, z - 0.01).rotation.y = Math.PI;
    const fg = new THREE.ConeGeometry(0.13, 1.2, 12, 1, true);
    fg.rotateX(-Math.PI / 2);
    fg.translate(0, 0, -0.6);
    flames.push(part(f, fg, flameMat, x, x === 0 ? 0 : -0.05, z));
    const cg = new THREE.ConeGeometry(0.08, 0.6, 8, 1, true);
    cg.rotateX(-Math.PI / 2);
    cg.translate(0, 0, -0.3);
    flames.push(part(f, cg, coreMat, x, x === 0 ? 0 : -0.05, z));
  }
  for (const mm of [body, dark, trim, glass]) mm.userData.env = 0.5;
  return { ship, flames };
}

function asteroidGeo(seed: number, detail: number) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const rand = seeded(seed);
  const bumps = Array.from({ length: 22 }, () => ({
    d: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
    a: (rand() - 0.5) * 1.15,
    s: 1.4 + rand() * 7,
  }));
  const craters = Array.from({ length: 12 }, () => ({
    d: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
    w: 0.12 + rand() * 0.28,
  }));
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let r = 1;
    for (const b of bumps) r += b.a * Math.pow(Math.max(0, v.dot(b.d)), b.s);
    let shade = 0;
    for (const k of craters) {
      const dd = Math.acos(THREE.MathUtils.clamp(v.dot(k.d), -1, 1)) / k.w;
      if (dd < 1) {
        r -= (1 - dd * dd) * 0.24;
        shade -= 0.07 * (1 - dd);
      } else if (dd < 1.35) r += 0.055 * (1 - (dd - 1) / 0.35);
    }
    const grit = Math.sin(v.x * 17 + seed) * Math.sin(v.y * 15 + 1.4) * Math.sin(v.z * 19 + 2.2);
    const ridge = Math.sin(v.x * 6.5 + seed * 0.3) * Math.cos(v.z * 5.2 - seed);
    r += grit * 0.09 + ridge * 0.1;
    // Stretch each rock differently so the field is not a set of matching blobs.
    const sx = 1.08 + ((seed * 3) % 7) * 0.07;
    const sy = 0.68 + ((seed * 5) % 5) * 0.06;
    const sz = 0.84 + ((seed * 2) % 6) * 0.06;
    pos.setXYZ(i, v.x * r * sx, v.y * r * sy, v.z * r * sz);
    c.setHSL(0.06 + (seed % 5) * 0.014, 0.2 + grit * 0.05, 0.15 + (r - 1) * 0.3 + shade + grit * 0.05).toArray(col, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** A spaceship weaving through an asteroid field, replanning its route ahead. */
export function autopilot(color: number, low: boolean): Sculpture {
  const g = new THREE.Group();
  const { ship, flames } = spaceship(color);
  ship.rotation.order = "YXZ";
  ship.scale.setScalar(1.2);
  g.add(ship);

  const rand = seeded(42);
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.06, flatShading: false });
  rockMat.userData.env = 0.22;
  const SPAN = 110;
  const NEAR = 34;
  const kinds = [0, 1, 2].map((k) => {
    const n = low ? 12 : 24;
    const mesh = new THREE.InstancedMesh(asteroidGeo(k * 13 + 1, low ? 2 : 4), rockMat, n);
    mesh.frustumCulled = false;
    g.add(mesh);
    const rocks = Array.from({ length: n }, () => {
      const a = rand() * Math.PI * 2;
      const r = 5.5 + Math.pow(rand(), 0.8) * 16;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.7,
        z: rand() * SPAN,
        s: 0.35 + Math.pow(rand(), 2.2) * 1.9,
        spin: new THREE.Vector3(rand(), rand(), rand()),
      };
    });
    return { mesh, rocks };
  });

  // A few nearer rocks so a pass can fill the edge of the frame and leave it.
  const closeMesh = new THREE.InstancedMesh(asteroidGeo(77, low ? 2 : 4), rockMat, low ? 4 : 7);
  closeMesh.frustumCulled = false;
  g.add(closeMesh);
  const closeRocks = Array.from({ length: closeMesh.count }, () => {
    const a = rand() * Math.PI * 2;
    const r = 3.4 + rand() * 2.4;
    return {
      x: Math.cos(a) * r,
      y: Math.sin(a) * r * 0.62,
      z: rand() * SPAN,
      s: 1.15 + rand() * 1.15,
      spin: new THREE.Vector3(rand(), rand(), rand()),
    };
  });

  // Obstacles on the flight line that the ship steers around.
  const blockers = Array.from({ length: 4 }, (_, i) => {
    const mesh = part(g, asteroidGeo(100 + i, low ? 2 : 4), rockMat);
    mesh.scale.setScalar(1.55);
    return { mesh, x: (i % 2 ? 1 : -1) * 1.4, y: (rand() - 0.5) * 1.2, z: (i / 4) * SPAN };
  });

  // Star streaks rushing past.
  const S = low ? 80 : 200;
  const streak = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 1.4), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.6, fog: false }), S);
  streak.frustumCulled = false;
  g.add(streak);
  const stars = Array.from({ length: S }, () => {
    const a = rand() * Math.PI * 2;
    const r = 4 + rand() * 18;
    return [Math.cos(a) * r, Math.sin(a) * r, rand() * SPAN];
  });

  // A full sphere of stars and a faint nebula around the flight.
  const NS = low ? 600 : 1500;
  const sp = new Float32Array(NS * 3);
  for (let i = 0; i < NS; i++) {
    const v = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(120);
    v.toArray(sp, i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const field = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, fog: false, depthWrite: false }));
  field.frustumCulled = false;
  g.add(field);
  const nebula = new THREE.Mesh(
    new THREE.SphereGeometry(140, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec3 vD; void main(){
        vec3 d = normalize(vD);
        float n = sin(d.x * 5.0 + sin(d.y * 4.0) * 1.5) * sin(d.y * 6.0 + d.z * 3.0) * 0.5 + 0.5;
        float band = exp(-pow(d.y + d.x * 0.4, 2.0) * 8.0);
        vec3 c = mix(vec3(0.02, 0.04, 0.14), vec3(0.1, 0.03, 0.14), n) * band * n;
        gl_FragColor = vec4(c, 1.0);
      }`,
      blending: THREE.AdditiveBlending,
    }),
  );
  nebula.renderOrder = -5;
  g.add(nebula);
  // A distant planet.
  const planet = part(g, new THREE.SphereGeometry(14, 32, 16), new THREE.MeshLambertMaterial({ color: 0x8a6a9a, emissive: 0x0a0612, fog: false }), 30, 22, -120);
  planet.renderOrder = -4;

  // Planned route ahead of the ship.
  const R = 24;
  const routeGeo = new THREE.BufferGeometry();
  const routePos = new THREE.BufferAttribute(new Float32Array(R * 3), 3);
  routeGeo.setAttribute("position", routePos);
  const route = new THREE.Line(routeGeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7, fog: false }));
  route.frustumCulled = false;
  g.add(route);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const SPEED = 9;
  // Field coordinate to local z; the ship sits at z = 0 and rocks travel toward +z.
  // Rocks travel toward +z, past the ship and the camera, then recycle far ahead.
  const wrap = (z: number, t: number) => ((((z + t * SPEED) % SPAN) + SPAN) % SPAN) - SPAN + NEAR;
  const pathAt = (z: number, t: number, out: THREE.Vector3) => {
    let x = Math.sin(t * 0.6 + z * 0.05) * 0.6;
    let y = Math.sin(t * 0.8 + z * 0.04) * 0.3;
    for (const b of blockers) {
      const bz = wrap(b.z, t);
      const k = Math.exp(-((z - bz) ** 2) / 30);
      x -= Math.sign(b.x) * 2.4 * k;
      y += (b.y > 0 ? -0.8 : 0.8) * k;
    }
    return out.set(x, y, z);
  };
  const ahead = new THREE.Vector3();
  const here = new THREE.Vector3();

  const update = (t: number) => {
    pathAt(0, t, here);
    pathAt(-3, t, ahead);
    // Keep the ship near the middle of the frame by drifting the field the other way.
    g.position.set(-here.x * 0.6, -here.y * 0.6, 0);
    ship.position.copy(here);
    const dx = ahead.x - here.x;
    ship.rotation.set(THREE.MathUtils.clamp((ahead.y - here.y) * 0.3, -0.3, 0.3), THREE.MathUtils.clamp(-dx * 0.2, -0.35, 0.35), THREE.MathUtils.clamp(-dx * 0.6, -0.7, 0.7));
    flames.forEach((f, i) => f.scale.set(1, 1, 0.9 + Math.sin(t * 37 + i * 2) * 0.12 + Math.sin(t * 23 + i) * 0.08));

    for (const { mesh, rocks } of kinds) {
      rocks.forEach((r, i) => {
        const z = wrap(r.z, t);
        // Fade in only while a rock is still far ahead. After the ship passes it, it keeps its size and leaves the frame.
        const fade = THREE.MathUtils.smoothstep(z, -SPAN + NEAR, -SPAN + NEAR + 16);
        q.setFromEuler(e.set(t * r.spin.x * 0.5, t * r.spin.y * 0.5, t * r.spin.z * 0.5));
        mesh.setMatrixAt(i, m.compose(p.set(r.x, r.y, z), q, sc.setScalar(r.s * fade)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    closeRocks.forEach((r, i) => {
      const z = wrap(r.z, t);
      const fade = THREE.MathUtils.smoothstep(z, -SPAN + NEAR, -SPAN + NEAR + 16);
      q.setFromEuler(e.set(t * r.spin.x * 0.45, t * r.spin.y * 0.45, t * r.spin.z * 0.45));
      closeMesh.setMatrixAt(i, m.compose(p.set(r.x, r.y, z), q, sc.setScalar(r.s * fade)));
    });
    closeMesh.instanceMatrix.needsUpdate = true;
    for (const b of blockers) {
      const z = wrap(b.z, t);
      b.mesh.position.set(b.x, b.y, z);
      b.mesh.rotation.set(t * 0.4, t * 0.3, 0);
      b.mesh.scale.setScalar(1.55 * THREE.MathUtils.smoothstep(z, -SPAN + NEAR, -SPAN + NEAR + 16));
    }
    stars.forEach(([x, y, z], i) => streak.setMatrixAt(i, m.makeTranslation(x, y, wrap(z, t * 2.2))));
    streak.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < R; i++) {
      pathAt(-2 - i * 1.1, t, p);
      routePos.setXYZ(i, p.x, p.y, p.z);
    }
    routePos.needsUpdate = true;
  };
  update(0);
  return { obj: g, update };
}
