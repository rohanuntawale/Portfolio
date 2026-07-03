"use client";

import { useEffect, useRef } from "react";
import { HUE_HEX, type Hue } from "@/data/graph";

/**
 * A living plexus — drifting nodes joined by synapse lines that brighten
 * as they cross, with the occasional signal firing along an edge.
 * This is the animated "neural network" backdrop behind every note page.
 * Cheap (one canvas, ~50 points), theme-tinted, and reduced-motion aware.
 */
export default function NeuralField({ hue = "cyan" }: { hue?: Hue }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const rgb = hexToRgb(HUE_HEX[hue]);
    const line = (a: number) => `rgba(${rgb.r},${rgb.g},${rgb.b},${a})`;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let disposed = false;

    interface P {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
    }
    let pts: P[] = [];
    interface Signal {
      a: number;
      b: number;
      t: number;
      speed: number;
    }
    let signals: Signal[] = [];

    const LINK = 148; // px within which two nodes connect

    function build() {
      const density = Math.min(W, 1400) * H;
      const count = Math.max(
        14,
        Math.min(58, Math.round(density / 26000)),
      );
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 0.8 + Math.random() * 1.6,
      }));
      signals = [];
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      build();
    }

    function maybeFire() {
      if (signals.length > 5 || pts.length < 2) return;
      if (Math.random() > 0.03) return;
      const a = (Math.random() * pts.length) | 0;
      // pick a nearby node as the target
      let b = -1;
      let best = LINK * LINK;
      for (let i = 0; i < pts.length; i++) {
        if (i === a) continue;
        const dx = pts[a].x - pts[i].x;
        const dy = pts[a].y - pts[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < best) {
          best = d2;
          b = i;
        }
      }
      if (b !== -1) signals.push({ a, b, t: 0, speed: 0.012 + Math.random() * 0.02 });
    }

    function frame() {
      if (disposed) return;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);

      // move
      for (const p of pts) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
        }
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        p.x = Math.max(0, Math.min(W, p.x));
        p.y = Math.max(0, Math.min(H, p.y));
      }

      // links
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            const a = (1 - d / LINK) * 0.16;
            ctx!.strokeStyle = line(a);
            ctx!.lineWidth = 1;
            ctx!.beginPath();
            ctx!.moveTo(pts[i].x, pts[i].y);
            ctx!.lineTo(pts[j].x, pts[j].y);
            ctx!.stroke();
          }
        }
      }

      // nodes
      for (const p of pts) {
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx!.fillStyle = line(0.5);
        ctx!.fill();
      }

      // firing signals
      if (!reduced) {
        maybeFire();
        signals = signals.filter((s) => {
          s.t += s.speed;
          if (s.t >= 1) return false;
          const A = pts[s.a];
          const B = pts[s.b];
          if (!A || !B) return false;
          const x = A.x + (B.x - A.x) * s.t;
          const y = A.y + (B.y - A.y) * s.t;
          const glow = Math.sin(s.t * Math.PI); // fade in/out
          ctx!.beginPath();
          ctx!.arc(x, y, 2.4, 0, Math.PI * 2);
          ctx!.fillStyle = line(0.9 * glow);
          ctx!.shadowBlur = 10;
          ctx!.shadowColor = line(0.8 * glow);
          ctx!.fill();
          ctx!.shadowBlur = 0;
          return true;
        });
      }

      raf = requestAnimationFrame(frame);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    frame();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [hue]);

  return (
    <canvas ref={ref} className="absolute inset-0 w-full h-full" aria-hidden="true" />
  );
}

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
