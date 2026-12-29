import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { droneParts, type DronePartId } from "@/data/vannikawachh";
import { projects } from "@/data/projects";
import { clampToBounds, stepNodes, type StarEdge, type StarNode } from "@/lib/constellation";
import { CONSTELLATION, FINALE, HERO, ISLANDS, sampleStop, sampleView, stopAt, stops, viewAt, type Vec3, type View } from "@/lib/journey";
import { pixelRatioFor, type Quality } from "@/lib/quality";
import { buildClouds, buildLanterns, buildSky, buildStars, buildTerrain, buildTrees, buildWater } from "./environment";
import { buildAvatar } from "./avatar";
import { buildIsland, rock } from "./islands";
import { ISLAND_COLORS } from "./palette";

export interface WorldHooks {
  anchors: () => number[];
  /** Views for the current inner page, or null on the landing page. */
  views: () => View[] | null;
  nodeLabels: () => (HTMLElement | null)[];
  droneTime: { current: number };
  droneActive: { current: DronePartId };
  droneMarkers: () => Partial<Record<DronePartId, HTMLElement | null>>;
  onTelemetry: (t: number) => void;
  onStop: (f: number) => void;
}

const SKILLS_STOP = stops.findIndex((s) => s.id === "skills");
const DRONE_INDEX = projects.findIndex((p) => p.id === "vannikawachh");
const DRONE_STOP = DRONE_INDEX + 1;
const SPACE_STOP = stops.findIndex((s) => s.id === "island-4");
const SPACE = new THREE.Color(0x000004);
const WHITE = new THREE.Color(0xfff2e0);

const DUSK = { top: new THREE.Color(0x2b2a6b), horizon: new THREE.Color(0xff8a5c), fog: new THREE.Color(0xe07a6a) };
const NIGHT = { top: new THREE.Color(0x010208), horizon: new THREE.Color(0x0c0f30), fog: new THREE.Color(0x090b24) };
const SUN_DIR = new THREE.Vector3(0.02, 0.2, -1).normalize();
const SUN_DIR_PHONE = new THREE.Vector3(-0.16, 0.42, -1).normalize();
const MOON_DIR = new THREE.Vector3(0.42, 0.42, -1).normalize();

const SUN_DUSK = new THREE.Color(0xffc49a);
const SUN_NIGHT = new THREE.Color(0x8fa0ff);

export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 700);
  private raf = 0;
  private last = 0;
  private time = 0;
  private ratio: number;
  private f = 0;
  private vf = 0;
  private vTarget = 0;
  private night = 0;
  private shownCam: Vec3 = [0, 0, 0];
  private shownLook: Vec3 = [0, 0, 0];
  private flightFrom: { cam: Vec3; look: Vec3; night: number; f: number; t: number } | null = null;
  private target = 0;
  private cam: Vec3 = [0, 0, 0];
  private look: Vec3 = [0, 0, 0];
  private pointer = new THREE.Vector2();
  private sway = new THREE.Vector2();
  private w = 1;
  private h = 1;
  private portraitView = false;
  private wide = window.matchMedia("(min-width: 48rem) and (min-aspect-ratio: 1/1)");
  private frames = 0;
  private frameSum = 0;
  private slow = 0;

  private sky = buildSky();
  private stars: THREE.Points;
  private water: THREE.Mesh;
  private clouds: THREE.InstancedMesh;
  private fill = new THREE.DirectionalLight(0xffb8a0, 0.9);
  private fog = new THREE.Fog(0xe07a6a, 40, 230);
  private sun = new THREE.DirectionalLight(0xffc49a, 2.2);
  private hemi = new THREE.HemisphereLight(0xffd6c0, 0x2a2a50, 1.4);
  private lanterns: ReturnType<typeof buildLanterns>;
  private islands: ReturnType<typeof buildIsland>[];
  private hero = new THREE.Group();
  private heroRing: THREE.Mesh;
  private heroOrbit: THREE.Mesh;
  private avatar: ReturnType<typeof buildAvatar>;
  private valley = new THREE.Group();

  nodes: StarNode[];
  private constellation = new THREE.Group();
  private nodeMesh: THREE.InstancedMesh;
  private lineGeo = new THREE.BufferGeometry();
  private linePos: THREE.BufferAttribute;
  private dragged = -1;
  private fade = 1;
  private lineMat = new THREE.LineBasicMaterial({ color: 0x9fb0ff, transparent: true, opacity: 0.55, fog: false });
  private active = -1;
  private moving = true;
  private labelSizes: [number, number][] = [];

  private flight: NonNullable<ReturnType<typeof buildIsland>["flight"]>;
  private env: THREE.WebGLRenderTarget | null = null;
  private sinceUi = 0;
  private finale = new THREE.Group();

  private m4 = new THREE.Matrix4();
  private v3 = new THREE.Vector3();
  private col = new THREE.Color();
  private ray = new THREE.Raycaster();
  private plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -CONSTELLATION[2]);
  private off = new THREE.Vector2();

  constructor(
    canvas: HTMLCanvasElement,
    readonly quality: Quality,
    public still: boolean,
    nodes: StarNode[],
    private edges: StarEdge[],
    private hooks: WorldHooks,
  ) {
    const low = quality === "low";
    this.nodes = nodes.map((n) => ({ ...n }));
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: "high-performance", stencil: false }));
    this.ratio = pixelRatioFor(quality, window.devicePixelRatio);
    r.setPixelRatio(this.ratio);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    r.debug.checkShaderErrors = process.env.NODE_ENV !== "production";

    const s = this.scene;
    s.fog = this.fog;
    s.add(this.sky);
    this.stars = buildStars(low);
    s.add(this.stars);
    this.clouds = buildClouds(low);
    this.water = buildWater(low);
    this.lanterns = buildLanterns(low);
    this.valley.add(buildTerrain(low), buildTrees(low), this.clouds, this.water, this.lanterns.mesh);
    s.add(this.valley);
    this.sun.position.set(-30, 40, -60);
    this.fill.position.set(20, 15, 60);
    s.add(this.sun, this.hemi, this.fill);

    // Hero: the avatar standing on a floating plinth inside a ring.
    this.hero.position.set(...HERO);
    s.add(this.hero);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2, 0.35, 9), new THREE.MeshLambertMaterial({ color: 0x4c9a72, flatShading: true }));
    plinth.position.y = -2.0;
    this.hero.add(plinth);
    const base = rock(3, 2);
    base.position.y = -2.15;
    this.hero.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.05, 6, 64), new THREE.MeshBasicMaterial({ color: 0xff7a59 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -1.83;
    this.hero.add(rim);
    this.heroRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.07, 8, 96), new THREE.MeshBasicMaterial({ color: 0xff7a59 }));
    this.heroRing.position.set(0, 0.3, -1.55);
    this.hero.add(this.heroRing);
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(2.55, 64),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec2 vUv; void main(){
          float d = length(vUv - vec2(0.5, 0.62));
          vec3 c = mix(vec3(0.16, 0.09, 0.2), vec3(0.02, 0.02, 0.07), smoothstep(0.0, 0.6, d));
          gl_FragColor = vec4(c, 0.94);
          #include <colorspace_fragment>
        }`,
      }),
    );
    halo.position.set(0, 0.3, -1.6);
    this.hero.add(halo);
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.02, 4, 96, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: 0x5ee0c8, transparent: true, opacity: 0.7 }));
    orbit.position.set(0, 0.3, -1.65);
    this.hero.add(orbit);
    this.heroOrbit = orbit;
    this.avatar = buildAvatar(4.1, low);
    this.avatar.group.position.y = -1.83;
    this.hero.add(this.avatar.group);

    this.islands = projects.map((p, i) => {
      const isl = buildIsland(p.id, i, ISLANDS[i], low);
      s.add(isl.group);
      return isl;
    });

    // Constellation.
    this.constellation.position.set(...CONSTELLATION);
    s.add(this.constellation);
    this.nodeMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }),
      this.nodes.length,
    );
    this.nodeMesh.frustumCulled = false;
    this.linePos = new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3);
    this.linePos.setUsage(THREE.DynamicDrawUsage);
    this.lineGeo.setAttribute("position", this.linePos);
    const lines = new THREE.LineSegments(this.lineGeo, this.lineMat);
    lines.frustumCulled = false;
    this.constellation.add(lines, this.nodeMesh);
    this.paintNodes();
    this.layoutNodes();

    this.flight = this.islands[DRONE_INDEX].flight!;
    const pmrem = new THREE.PMREMGenerator(r);
    const room = new RoomEnvironment();
    this.env = pmrem.fromScene(room, 0.04, 0.1, 100, { size: 64 });
    room.dispose();
    pmrem.dispose();
    const reflect = (o: THREE.Object3D) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) {
        o.material.envMap = this.env!.texture;
        o.material.envMapIntensity = (o.material.userData.env as number | undefined) ?? 0.9;
      }
    };
    for (const isl of this.islands) isl.group.traverse(reflect);
    this.avatar.group.traverse(reflect);
    // Finale: a great ringed planet.
    this.finale.position.set(...FINALE);
    s.add(this.finale);
    const sphere = new THREE.IcosahedronGeometry(9, low ? 2 : 3);
    const sp = sphere.attributes.position;
    const bands = new Float32Array(sp.count * 3);
    const warm = new THREE.Color(0xff7a59);
    const gold = new THREE.Color(0xffc857);
    const deep = new THREE.Color(0xc2456a);
    for (let i = 0; i < sp.count; i++) {
      const y = sp.getY(i);
      const b = Math.sin(y * 1.1 + Math.sin(sp.getX(i) * 0.4) * 0.8);
      this.col.copy(warm).lerp(b > 0 ? gold : deep, Math.abs(b) * 0.55).toArray(bands, i * 3);
    }
    sphere.setAttribute("color", new THREE.BufferAttribute(bands, 3));
    const planet = new THREE.Mesh(
      sphere,
      new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x5a2030, flatShading: true, fog: false }),
    );
    this.finale.add(planet);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(12, 16, 96),
      new THREE.MeshBasicMaterial({ color: 0xffc857, side: THREE.DoubleSide, transparent: true, opacity: 0.55, fog: false }),
    );
    ring.rotation.x = Math.PI / 2.3;
    this.finale.add(ring);
    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(17, 17.4, 96),
      new THREE.MeshBasicMaterial({ color: 0x5ee0c8, side: THREE.DoubleSide, fog: false }),
    );
    ring2.rotation.x = Math.PI / 2.3;
    this.finale.add(ring2);

    this.resize();
    this.snap();
    window.addEventListener("resize", this.resize);
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onHeroClick);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.start();
  }

  private resize = () => {
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.portraitView = !this.wide.matches;
    this.camera.fov = this.portraitView ? (this.camera.aspect > 0.6 ? 58 : 68) : 50;
    this.camera.updateProjectionMatrix();
    // Fit the constellation to the screen, turning it upright on phones.
    const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 18;
    const halfW = halfH * this.camera.aspect;
    if (this.portraitView) {
      const k = Math.min((halfW * 0.72) / 4.6, (halfH * 0.55) / 8);
      this.constellation.rotation.z = Math.PI / 2;
      this.constellation.scale.set(k, k, 1);
    } else {
      this.constellation.rotation.z = 0;
      this.constellation.scale.set(Math.min(1, (halfW * 0.85) / 8.5), 1, 1);
    }
    this.finale.scale.setScalar(this.portraitView ? 0.8 : 1);
    this.labelSizes = this.hooks.nodeLabels().map((l) => (l ? [l.offsetWidth, l.offsetHeight] : [0, 0]));
    this.onScroll();
    this.invalidate();
  };

  private snap() {
    if (this.hooks.views()) {
      this.vf = this.vTarget = viewAt(window.scrollY, this.hooks.anchors());
    } else {
      this.f = this.target = stopAt(window.scrollY, this.hooks.anchors());
    }
  }

  /** Flies from the current camera to wherever the new page looks. */
  travel() {
    this.active = -1;
    this.dragged = -1;
    this.paintNodes();
    this.flightFrom = this.still || !this.drawn ? null : { cam: [...this.shownCam], look: [...this.shownLook], night: this.night, f: this.sceneAt, t: 0 };
    this.snap();
    this.resize();
    this.onScroll();
  }

  private onScroll = () => {
    if (this.hooks.views()) {
      this.vTarget = viewAt(window.scrollY, this.hooks.anchors());
      if (this.still) {
        this.vf = Math.round(this.vTarget);
        this.invalidate();
      }
      return;
    }
    this.target = stopAt(window.scrollY, this.hooks.anchors());
    if (this.still) {
      this.f = Math.round(this.target);
      this.invalidate();
    }
  };

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || this.dragged >= 0) return;
    this.pointer.set((e.clientX / this.w) * 2 - 1, (e.clientY / this.h) * 2 - 1);
    const target = e.target as HTMLElement | null;
    const overUi = !!target?.closest("a, button, input, textarea, select, [role='button']");
    document.body.style.cursor = !overUi && this.hitsHero(e) ? "pointer" : "";
  };

  private hitsHero(e: PointerEvent) {
    if (!this.hero.visible || this.hooks.views()) return false;
    this.pointerNdc.set((e.clientX / this.w) * 2 - 1, -(e.clientY / this.h) * 2 + 1);
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    return this.raycaster.intersectObject(this.avatar.group, true).length > 0;
  }

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();

  private onHeroClick = (e: PointerEvent) => {
    if (!this.hero.visible || this.hooks.views()) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button, input, textarea, select, [role='button']")) return;
    if (this.hitsHero(e)) this.avatar.react();
  };

  private onVisibility = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  invalidate() {
    if (this.still && !this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  setStill(still: boolean) {
    this.still = still;
    this.flightFrom = null;
    this.stop();
    this.onScroll();
    this.start();
  }

  private start() {
    this.last = performance.now();
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  }
  private stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private frame = (now: number) => {
    this.raf = 0;
    const raw = Math.max(0, now - this.last);
    this.last = now;
    const dt = this.still ? 0 : Math.min(0.05, raw / 1000);
    this.time += dt;
    const t = this.time;

    const ease = 1 - Math.exp(-Math.min(0.25, raw / 1000) * 5);
    const views = this.hooks.views();
    let night: number;
    if (views) {
      if (!this.still) this.vf += (this.vTarget - this.vf) * ease;
      const v = sampleView(views, this.vf, this.cam, this.look);
      night = v.night;
      this.f = v.scene;
    } else {
      if (!this.still) this.f += (this.target - this.f) * ease;
      night = sampleStop(this.f, this.cam, this.look);
      this.hooks.onStop(this.f);
    }

    this.sway.lerp(this.pointer, 1 - Math.exp(-dt * 3));
    const c = this.camera;
    let [cx, cy, cz] = this.cam;
    let [lx, ly, lz] = this.look;
    if (views && this.portraitView) {
      // Centre the subject in the upper half on narrow screens.
      const i = Math.min(views.length - 1, Math.floor(this.vf));
      const j = Math.min(views.length - 1, i + 1);
      const u = this.vf - i;
      const A = this.phoneView(views[i]);
      const B = this.phoneView(views[j]);
      cx = THREE.MathUtils.lerp(A[0], B[0], u);
      cy = THREE.MathUtils.lerp(A[1], B[1], u);
      cz = THREE.MathUtils.lerp(A[2], B[2], u);
      lx = THREE.MathUtils.lerp(A[3], B[3], u);
      ly = THREE.MathUtils.lerp(A[4], B[4], u);
      lz = THREE.MathUtils.lerp(A[5], B[5], u);
    } else if (this.portraitView) {
      // Blend between phone framings that centre each subject in the upper half.
      const i = Math.min(stops.length - 1, Math.floor(this.f));
      const j = Math.min(stops.length - 1, i + 1);
      const u = this.f - i;
      const A = this.phone(i);
      const B = this.phone(j);
      cx = THREE.MathUtils.lerp(A[0], B[0], u);
      cy = THREE.MathUtils.lerp(A[1], B[1], u) + Math.sin(u * Math.PI) * 3;
      cz = THREE.MathUtils.lerp(A[2], B[2], u);
      lx = THREE.MathUtils.lerp(A[3], B[3], u);
      ly = THREE.MathUtils.lerp(A[4], B[4], u);
      lz = THREE.MathUtils.lerp(A[5], B[5], u);
    }
    const from = this.flightFrom;
    if (from) {
      from.t = Math.min(1, from.t + Math.min(0.1, raw / 1000) / 1.3);
      const k = from.t < 0.5 ? 4 * from.t ** 3 : 1 - (-2 * from.t + 2) ** 3 / 2;
      const L = THREE.MathUtils.lerp;
      cx = L(from.cam[0], cx, k);
      cy = L(from.cam[1], cy, k) + Math.sin(k * Math.PI) * 6;
      cz = L(from.cam[2], cz, k);
      lx = L(from.look[0], lx, k);
      ly = L(from.look[1], ly, k);
      lz = L(from.look[2], lz, k);
      night = L(from.night, night, k);
      const scene = L(from.f, this.f, k);
      if (from.t >= 1) this.flightFrom = null;
      this.sceneAt = scene;
    } else this.sceneAt = this.f;
    this.shownCam[0] = cx;
    this.shownCam[1] = cy;
    this.shownCam[2] = cz;
    this.shownLook[0] = lx;
    this.shownLook[1] = ly;
    this.shownLook[2] = lz;
    this.night = night;
    this.drawn = true;
    const f = this.sceneAt;
    // Hold the camera steady at the drone.
    const calm = views ? 1 : THREE.MathUtils.smoothstep(Math.abs(this.f - DRONE_STOP), 0.2, 0.8);
    c.position.set(cx + this.sway.x * 0.6 * calm, cy - this.sway.y * 0.3 * calm, cz);
    c.lookAt(lx, ly, lz);
    c.updateMatrixWorld();

    // Sky and light follow the time of day.
    const u = this.sky.material.uniforms;
    u.uTop.value.lerpColors(DUSK.top, NIGHT.top, night);
    u.uHorizon.value.lerpColors(DUSK.horizon, NIGHT.horizon, night);
    u.uNight.value = night;
    u.uSunDir.value.lerpVectors(this.portraitView ? SUN_DIR_PHONE : SUN_DIR, MOON_DIR, THREE.MathUtils.smoothstep(night, 0.3, 1)).normalize();
    this.fog.color.lerpColors(DUSK.fog, NIGHT.fog, night);
    const wu = (this.water.material as THREE.ShaderMaterial).uniforms;
    wu.uTime.value = t;
    wu.uNight.value = night;
    wu.uSky.value.copy(u.uHorizon.value);
    wu.uFog.value.copy(this.fog.color);
    (this.stars.material as THREE.PointsMaterial).opacity = THREE.MathUtils.smoothstep(night, 0.25, 0.9);
    this.sky.position.copy(c.position);
    this.stars.position.copy(c.position);
    this.sun.intensity = 2.2 - night * 1.4;
    this.sun.color.lerpColors(SUN_DUSK, SUN_NIGHT, night);
    this.hemi.intensity = 1.4 - night * 0.6;
    this.hemi.color.lerpColors(SUN_DUSK, SUN_NIGHT, night);
    this.fill.color.lerpColors(SUN_DUSK, SUN_NIGHT, night);
    this.fill.intensity = 0.9 - night * 0.3;
    // Open space around the Autopilot stop.
    const space = 1 - THREE.MathUtils.smoothstep(Math.abs(f - SPACE_STOP), 0.25, 0.75);
    if (space > 0) {
      u.uTop.value.lerp(SPACE, space);
      u.uHorizon.value.lerp(SPACE, space);
      this.fog.color.lerp(SPACE, space);
      wu.uFog.value.copy(this.fog.color);
      wu.uSky.value.copy(u.uHorizon.value);
    }
    u.uSunVis.value = 1 - space;
    this.sun.intensity += space * 1.6;
    this.sun.color.lerp(WHITE, space);
    this.hemi.intensity -= space * 0.5;
    this.fill.intensity -= space * 0.4;
    this.valley.visible = space < 0.98;
    this.valley.position.y = -space * 40;
    const cm = this.clouds.material as THREE.MeshLambertMaterial;
    cm.opacity = 0.9 * (1 - THREE.MathUtils.smoothstep(night, 0.4, 0.95));
    this.clouds.visible = cm.opacity > 0.01;

    this.lanterns.update(t, c.position);
    this.hero.visible = !views;
    this.hero.position.y = HERO[1] + Math.sin(t * 0.9) * 0.15;
    this.hero.rotation.y = -0.25 + this.sway.x * 0.15;
    if (this.hero.visible) this.avatar.update(t, this.still ? Math.min(0.05, raw / 1000) : dt, this.pointer, this.still);
    this.heroRing.rotation.z = t * 0.2;
    this.heroOrbit.rotation.z = t * 0.25;
    this.islands.forEach((isl, i) => {
      if (i === SPACE_STOP - 1) {
        isl.group.visible = space > 0.02;
        isl.group.scale.setScalar(Math.max(0.001, space));
      } else isl.group.visible = space < 0.98 && isl.group.position.z < c.position.z + 10 && c.position.z - isl.group.position.z < 200;
      // Only animate islands near the camera.
      if (isl.group.visible && (Math.abs(f - (i + 1)) < 2.5 || this.still)) isl.update(t);
    });
    const rise = THREE.MathUtils.smoothstep(f, SKILLS_STOP + 0.1, SKILLS_STOP + 0.9);
    this.finale.visible = rise > 0;
    this.finale.position.y = FINALE[1] - (1 - rise) * 60;
    this.finale.rotation.y = t * 0.05;

    this.updateNodes(dt);
    this.updateDrone(dt);

    this.renderer.render(this.scene, c);
    this.syncLabels();

    if (!this.still) {
      this.adapt(raw);
      this.raf = requestAnimationFrame(this.frame);
    } else if (this.moving && this.constellation.visible) this.invalidate();
  };

  private sceneAt = 0;
  private drawn = false;
  private phoneViews = new Map<string, number[]>();
  private phoneView(v: View): number[] {
    const hit = this.phoneViews.get(v.id);
    if (hit) return hit;
    let out: number[];
    if (v.id.startsWith("island-")) out = this.phone(v.scene);
    else if (v.id === "stars") out = this.phone(SKILLS_STOP);
    else if (v.id === "planet") out = this.phone(stops.length - 1);
    else out = [...v.camera, v.camera[0] * 0.3, v.look[1], v.look[2]];
    this.phoneViews.set(v.id, out);
    return out;
  }

  private phoneCache: number[][] = [];
  private phone(i: number): number[] {
    if (this.phoneCache[i]) return this.phoneCache[i];
    const id = stops[i].id;
    let v: number[];
    if (id === "hero") v = [HERO[0], HERO[1] + 0.4, HERO[2] + 15, HERO[0], HERO[1] - 4.2, HERO[2]];
    else if (id === "skills") v = [CONSTELLATION[0], CONSTELLATION[1], CONSTELLATION[2] + 18, CONSTELLATION[0], CONSTELLATION[1] + 0.6, CONSTELLATION[2]];
    else if (id === "finale") v = [FINALE[0], FINALE[1] - 12, FINALE[2] + 62, FINALE[0], FINALE[1] - 20, FINALE[2]];
    else {
      const [x, y, z] = ISLANDS[i - 1];
      v = i === SPACE_STOP ? [x + 1, y + 4, z + 16, x, y - 4, z] : [x * 0.6, y + 4.5, z + 17, x, y - 2.2, z];
    }
    return (this.phoneCache[i] = v);
  }

  private adapt(ms: number) {
    if (ms > 250) return;
    this.frames++;
    this.frameSum += ms;
    if (this.frames < 90) return;
    const avg = this.frameSum / this.frames;
    this.frames = 0;
    this.frameSum = 0;
    if (avg > 22 && this.ratio > 0.75) {
      if (++this.slow >= 2) {
        this.slow = 0;
        this.ratio = Math.max(0.75, this.ratio - 0.25);
        this.renderer.setPixelRatio(this.ratio);
        this.renderer.setSize(this.w, this.h, false);
      }
    } else this.slow = 0;
  }

  // Constellation
  private paintNodes() {
    this.nodes.forEach((n, i) => {
      const near = this.active >= 0 && this.edges.some(([a, b]) => (a === this.active && b === i) || (b === this.active && a === i));
      const base = n.kind === "project" ? ISLAND_COLORS[i % ISLAND_COLORS.length] : 0xfff4e6;
      this.col.setHex(i === this.active ? 0xffffff : base);
      if (this.active >= 0 && i !== this.active && !near) this.col.multiplyScalar(0.3);
      this.nodeMesh.setColorAt(i, this.col);
    });
    this.nodeMesh.instanceColor!.needsUpdate = true;
  }

  private layoutNodes() {
    const sx = this.constellation.scale.x;
    const sy = this.constellation.scale.y;
    this.nodes.forEach((n, i) => {
      const s = (n.kind === "project" ? 0.42 : 0.26) * (i === this.dragged || i === this.active ? 1.35 : 1) * this.fade;
      this.m4.makeScale(s / sx, s / sy, s).setPosition(n.x, n.y, 0);
      this.nodeMesh.setMatrixAt(i, this.m4);
    });
    this.nodeMesh.instanceMatrix.needsUpdate = true;
    this.edges.forEach(([a, b], e) => {
      this.linePos.setXYZ(e * 2, this.nodes[a].x, this.nodes[a].y, 0);
      this.linePos.setXYZ(e * 2 + 1, this.nodes[b].x, this.nodes[b].y, 0);
    });
    this.linePos.needsUpdate = true;
    this.lineMat.opacity = 0.55 * this.fade;
  }

  private updateNodes(dt: number) {
    const fade = 1 - THREE.MathUtils.smoothstep(Math.abs(this.sceneAt - SKILLS_STOP), 0.2, 0.7);
    this.constellation.visible = fade > 0.01;
    if (!this.constellation.visible) return;
    this.fade = fade;
    if (this.moving || this.dragged >= 0) {
      this.moving = stepNodes(this.nodes, this.edges, this.dragged, dt || 1 / 60) > 0.0004;
    }
    this.layoutNodes();
  }

  private toPlane(x: number, y: number) {
    this.ray.setFromCamera(new THREE.Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), this.camera);
    if (!this.ray.ray.intersectPlane(this.plane, this.v3)) return null;
    return this.constellation.worldToLocal(this.v3);
  }

  beginDrag(i: number, x: number, y: number) {
    this.dragged = i;
    const p = this.toPlane(x, y);
    this.off.set(p ? this.nodes[i].x - p.x : 0, p ? this.nodes[i].y - p.y : 0);
    this.moving = true;
    this.invalidate();
  }
  drag(x: number, y: number) {
    if (this.dragged < 0) return;
    const p = this.toPlane(x, y);
    if (!p) return;
    const c = clampToBounds(p.x + this.off.x, p.y + this.off.y);
    this.nodes[this.dragged].x = c.x;
    this.nodes[this.dragged].y = c.y;
    this.moving = true;
    this.invalidate();
  }
  endDrag() {
    this.dragged = -1;
    this.moving = true;
    this.invalidate();
  }
  nudge(i: number, dx: number, dy: number) {
    if (this.portraitView) [dx, dy] = [dy, -dx];
    const c = clampToBounds(this.nodes[i].x + dx, this.nodes[i].y + dy);
    this.nodes[i].x = c.x;
    this.nodes[i].y = c.y;
    this.moving = true;
    this.invalidate();
  }
  reset(fresh: StarNode[]) {
    fresh.forEach((n, i) => Object.assign(this.nodes[i], n));
    this.moving = true;
    this.invalidate();
  }
  setActive(i: number) {
    this.active = i;
    this.paintNodes();
    this.invalidate();
  }

  // Drone
  private updateDrone(dt: number) {
    if (!this.islands[DRONE_INDEX].group.visible) return;
    const h = this.hooks;
    h.droneTime.current += dt;
    const t = h.droneTime.current;
    this.flight.fly(t, dt, this.still);
    this.flight.drone.highlight(!h.views() && Math.abs(this.f - DRONE_STOP) < 0.5 ? h.droneActive.current : null);
    this.sinceUi += dt;
    if (this.sinceUi > 0.25) {
      this.sinceUi = 0;
      h.onTelemetry(t);
    }
  }

  private place(el: HTMLElement, x: number, y: number, show: boolean) {
    const state = show ? "on" : "off";
    if (el.dataset.show !== state) el.dataset.show = state;
    if (show) el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }

  private syncLabels() {
    const home = !this.hooks.views() && !this.flightFrom;
    const showNodes = home && Math.abs(this.f - SKILLS_STOP) < 0.25;
    const labels = this.hooks.nodeLabels();
    for (let i = 0; i < labels.length; i++) {
      const l = labels[i];
      if (!l) continue;
      const n = this.nodes[i];
      this.v3.set(n.x, n.y, 0);
      this.constellation.localToWorld(this.v3).project(this.camera);
      const [lw, lh] = this.labelSizes[i] ?? [0, 0];
      const x = Math.max(4, Math.min(this.w - lw - 4, (this.v3.x * 0.5 + 0.5) * this.w - lw / 2));
      const y = Math.max(4, Math.min(this.h - lh - 4, (-this.v3.y * 0.5 + 0.5) * this.h + 14));
      this.place(l, x, y, showNodes);
    }
    const showDrone = home && Math.abs(this.f - DRONE_STOP) < 0.2;
    const markers = this.hooks.droneMarkers();
    for (const p of droneParts) {
      const el = markers[p.id];
      if (!el) continue;
      if (!showDrone) {
        this.place(el, 0, 0, false);
        continue;
      }
      this.flight.drone.anchors[p.id].getWorldPosition(this.v3).project(this.camera);
      this.place(el, (this.v3.x * 0.5 + 0.5) * this.w, (-this.v3.y * 0.5 + 0.5) * this.h, true);
    }
  }

  remeasure() {
    this.resize();
  }

  dispose() {
    this.stop();
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("pointermove", this.onPointer);
    window.removeEventListener("pointerdown", this.onHeroClick);
    document.body.style.cursor = "";
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.env?.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        (mat as THREE.MeshBasicMaterial).map?.dispose();
        mat.dispose();
      }
    });
    this.renderer.dispose();
  }
}
