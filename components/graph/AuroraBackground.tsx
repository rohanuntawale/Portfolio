"use client";

import { useEffect, useRef } from "react";

// Rendered tiny, then stretched + blurred → buttery "mesh gradient" aurora.
const W = 240;
const H = 135;

interface Blob {
  x: number; // base position (0–1)
  y: number;
  r: number; // radius as fraction of width
  ax: number; // drift amplitude
  ay: number;
  sp: number; // drift speed
  ph: number; // phase offset
  color: string; // rgba with alpha
}

// deep teal · muted violet · soft amber, all very dim, over near-black.
// Kept low-alpha and pushed to the edges so the centre (where the graph
// lives) and the text corners stay dark — "near-black sky", not an ocean.
const BLOBS: Blob[] = [
  { x: 0.2, y: 0.28, r: 0.5, ax: 0.14, ay: 0.1, sp: 0.05, ph: 0.0, color: "rgba(20,110,132,0.26)" },
  { x: 0.82, y: 0.78, r: 0.58, ax: 0.16, ay: 0.12, sp: 0.042, ph: 2.1, color: "rgba(22,80,120,0.24)" },
  { x: 0.78, y: 0.3, r: 0.44, ax: 0.12, ay: 0.15, sp: 0.061, ph: 4.0, color: "rgba(96,72,158,0.26)" },
  { x: 0.24, y: 0.8, r: 0.4, ax: 0.12, ay: 0.09, sp: 0.05, ph: 1.2, color: "rgba(158,116,54,0.2)" },
  { x: 0.9, y: 0.52, r: 0.34, ax: 0.1, ay: 0.12, sp: 0.045, ph: 3.3, color: "rgba(56,176,142,0.14)" },
];

export default function AuroraBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = W;
    canvas.height = H;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    let disposed = false;
    const start = performance.now();

    const frame = () => {
      if (disposed) return;
      const t = reduced ? 6 : (performance.now() - start) / 1000;

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#0a0e16";
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = "lighter";
      for (const b of BLOBS) {
        const x = (b.x + Math.cos(t * b.sp + b.ph) * b.ax) * W;
        const y = (b.y + Math.sin(t * b.sp * 0.8 + b.ph) * b.ay) * H;
        const r = b.r * W;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, b.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(frame);
    };

    frame();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
      <canvas
        ref={ref}
        className="absolute inset-0 w-full h-full"
        style={{ filter: "blur(64px) saturate(1.05)", transform: "scale(1.3)" }}
      />
      {/* dark veil keeps it a near-black sky */}
      <div className="absolute inset-0 bg-ink/45" />
      {/* centre darkening so the graph reads on a calm stage */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 52% at 50% 48%, rgba(10,14,22,0.55), transparent 70%)",
        }}
      />
      {/* grain to kill any banding */}
      <div className="absolute inset-0 deep-grain" />
    </div>
  );
}
