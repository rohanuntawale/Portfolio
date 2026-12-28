import * as THREE from "three";
import { pixelRatioFor, type Quality } from "@/lib/quality";

export interface StageView {
  el: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Called before each render with seconds since the last frame. */
  update: (dt: number, time: number) => void;
  resize: (w: number, h: number) => void;
  /** Called after rendering, for syncing DOM overlays. */
  after?: () => void;
  visible?: boolean;
  w?: number;
  h?: number;
  dirty?: boolean;
}

/**
 * One WebGL context for every 3D view on the page. Each view is drawn into
 * the rectangle of its DOM element with scissoring.
 */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  private views = new Set<StageView>();
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  private raf = 0;
  private last = 0;
  private time = 0;
  private ratio: number;
  private slow = 0;
  private frames = 0;
  private frameSum = 0;
  private idle = false;
  private byEl = new Map<Element, StageView>();
  still: boolean;

  constructor(readonly canvas: HTMLCanvasElement, readonly quality: Quality, still: boolean) {
    this.still = still;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: quality === "high",
      powerPreference: "high-performance",
      stencil: false,
    });
    this.ratio = pixelRatioFor(quality, window.devicePixelRatio);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    this.io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = this.byEl.get(e.target);
        if (v) v.visible = e.isIntersecting;
      }
      this.invalidate();
    });
    this.ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const v = this.byEl.get(e.target);
        if (!v) continue;
        v.w = Math.max(1, Math.round(e.contentRect.width));
        v.h = Math.max(1, Math.round(e.contentRect.height));
        v.camera.aspect = v.w / v.h;
        v.resize(v.w, v.h);
        v.camera.updateProjectionMatrix();
      }
      this.invalidate();
    });
    this.fit();
    window.addEventListener("resize", this.fit);
    window.addEventListener("scroll", this.onScroll, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.start();
  }

  private fit = () => {
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.invalidate();
  };
  private onScroll = () => {
    if (this.still) this.invalidate();
  };
  private onVisibility = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  add(view: StageView) {
    view.visible = true;
    let removed = false;
    const attach = () => {
      if (removed) return;
      this.views.add(view);
      this.byEl.set(view.el, view);
      this.io.observe(view.el);
      this.ro.observe(view.el);
      this.invalidate();
    };
    // Compile shaders without blocking the main thread where supported.
    if (this.renderer.extensions.has("KHR_parallel_shader_compile")) {
      this.renderer.compileAsync(view.scene, view.camera).then(attach, attach);
    } else attach();
    return () => {
      removed = true;
      this.io.unobserve(view.el);
      this.ro.unobserve(view.el);
      this.views.delete(view);
      this.byEl.delete(view.el);
    };
  }

  /** Requests a frame when the stage is in still mode. */
  invalidate() {
    if (this.still && !this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  setStill(still: boolean) {
    this.still = still;
    this.stop();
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
    const r = this.renderer;
    const H = window.innerHeight;

    // Read every layout box before any DOM writes.
    const active: { v: StageView; rect: DOMRect }[] = [];
    for (const v of this.views) {
      if (!v.visible || !v.w || !v.h) continue;
      active.push({ v, rect: v.el.getBoundingClientRect() });
    }
    if (active.length === 0 && this.idle) {
      if (!this.still) this.raf = requestAnimationFrame(this.frame);
      return;
    }
    this.idle = active.length === 0;
    r.setScissorTest(false);
    r.clear();
    r.setScissorTest(true);
    for (const { v, rect } of active) {
      v.update(dt, this.time);
      const y = H - rect.bottom;
      r.setViewport(rect.left, y, rect.width, rect.height);
      r.setScissor(rect.left, y, rect.width, rect.height);
      r.clearDepth();
      r.render(v.scene, v.camera);
    }
    for (const { v } of active) v.after?.();

    if (!this.still) {
      this.adapt(raw);
      this.raf = requestAnimationFrame(this.frame);
    }
  };

  /** Lowers the pixel ratio if frames stay slow. */
  private adapt(ms: number) {
    if (ms > 250) return;
    this.frames++;
    this.frameSum += ms;
    if (this.frames < 90) return;
    const avg = this.frameSum / this.frames;
    this.frames = 0;
    this.frameSum = 0;
    if (avg > 22 && this.ratio > 0.75) {
      this.slow++;
      if (this.slow >= 2) {
        this.slow = 0;
        this.ratio = Math.max(0.75, this.ratio - 0.25);
        this.renderer.setPixelRatio(this.ratio);
        this.fit();
      }
    } else this.slow = 0;
  }

  dispose() {
    this.stop();
    this.io.disconnect();
    this.ro.disconnect();
    window.removeEventListener("resize", this.fit);
    window.removeEventListener("scroll", this.onScroll);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.renderer.dispose();
  }
}

export function disposeScene(root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const mat of mats) {
      (mat as THREE.MeshBasicMaterial).map?.dispose();
      mat.dispose();
    }
  });
}
