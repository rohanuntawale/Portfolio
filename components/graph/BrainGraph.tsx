"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/lib/game-context";
import {
  graphNodes as NODES,
  graphEdges as EDGES,
  HUE_HEX as COLORS,
  type GraphNode,
} from "@/data/graph";

interface SimNode extends GraphNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

// ---- tiny colour helpers for the glassy node styling ----
type RGB = { r: number; g: number; b: number };
function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function mix(hex: string, target: number, amt: number): RGB {
  const c = hexToRgb(hex);
  return {
    r: c.r + (target - c.r) * amt,
    g: c.g + (target - c.g) * amt,
    b: c.b + (target - c.b) * amt,
  };
}
const lighten = (hex: string, amt: number) => mix(hex, 255, amt);
const darken = (hex: string, amt: number) => mix(hex, 0, amt);
const css = (c: RGB, a = 1) =>
  `rgba(${c.r | 0}, ${c.g | 0}, ${c.b | 0}, ${a})`;

export default function BrainGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const { unlock } = useGame();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let started = performance.now();
    let disposed = false;

    // ---- sim state ----
    const idx = new Map(NODES.map((n, i) => [n.id, i]));
    const nodes: SimNode[] = NODES.map((n, i) => ({
      ...n,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      phase: (i * 137.5 * Math.PI) / 180,
    }));
    const edges = EDGES.map(([a, b]) => [idx.get(a)!, idx.get(b)!] as const);
    const adjacency = new Set(edges.flatMap(([a, b]) => [`${a}-${b}`, `${b}-${a}`]));

    // ---- synapse pulses travelling along edges ----
    const pulses: { e: number; t: number; speed: number }[] = [];
    let lastPulse = performance.now();

    let hover = -1;
    let dragging = -1;
    let dragMoved = 0;
    let pointerX = 0;
    let pointerY = 0;

    const scaleR = () => Math.min(1, Math.min(W, H) / 760);

    function seed() {
      const cx = W / 2;
      const cy = H / 2;
      const ringX = W * 0.3;
      const ringY = H * 0.3;
      nodes.forEach((n, i) => {
        if (n.id === "rohan") {
          n.x = cx;
          n.y = cy;
        } else {
          const a = (i / (nodes.length - 1)) * Math.PI * 2;
          n.x = cx + Math.cos(a) * ringX * (0.75 + 0.35 * Math.random());
          n.y = cy + Math.sin(a) * ringY * (0.75 + 0.35 * Math.random());
        }
      });
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const first = W === 0;
      const prevW = W;
      const prevH = H;
      W = rect.width;
      H = rect.height;
      if (!first && prevH > 0) {
        for (const n of nodes) {
          n.x *= W / prevW;
          n.y *= H / prevH;
        }
      }
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      if (first) seed();
    }

    function step() {
      const cx = W / 2;
      const cy = H / 2;
      const s = scaleR();
      const t = performance.now() / 1000;

      // pair repulsion
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = a.x - b.x;
          let dy = a.y - b.y;
          const d2 = dx * dx + dy * dy + 40;
          const d = Math.sqrt(d2);
          const force = (9200 * s) / d2;
          dx /= d;
          dy /= d;
          a.vx += dx * force;
          a.vy += dy * force;
          b.vx -= dx * force;
          b.vy -= dy * force;
        }
      }

      // springs
      const rest = 150 * s;
      for (const [ai, bi] of edges) {
        const a = nodes[ai];
        const b = nodes[bi];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const stretch = (d - rest) * 0.004;
        a.vx += (dx / d) * stretch * d * 0.02;
        a.vy += (dy / d) * stretch * d * 0.02;
        b.vx -= (dx / d) * stretch * d * 0.02;
        b.vy -= (dy / d) * stretch * d * 0.02;
      }

      for (const n of nodes) {
        // centering (rohan pinned harder)
        const pull = n.id === "rohan" ? 0.02 : 0.0022;
        n.vx += (cx - n.x) * pull;
        n.vy += (cy - n.y) * pull;

        // gentle idle drift
        if (!reduced) {
          n.vx += Math.cos(t * 0.5 + n.phase) * 0.012;
          n.vy += Math.sin(t * 0.42 + n.phase * 1.7) * 0.012;
        }

        if (dragging !== -1 && nodes[dragging] === n) {
          n.x = pointerX;
          n.y = pointerY;
          n.vx = 0;
          n.vy = 0;
          continue;
        }

        n.vx *= 0.86;
        n.vy *= 0.86;
        n.x += n.vx;
        n.y += n.vy;

        // soft bounds
        const mx = Math.min(60, W * 0.14);
        const top = Math.min(50, H * 0.12);
        const bottom = Math.min(60, H * 0.16);
        if (n.x < mx) n.vx += (mx - n.x) * 0.02;
        if (n.x > W - mx) n.vx -= (n.x - (W - mx)) * 0.02;
        if (n.y < top) n.vy += (top - n.y) * 0.02;
        if (n.y > H - bottom) n.vy -= (n.y - (H - bottom)) * 0.02;
      }
    }

    function draw() {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);
      const s = scaleR();
      const entry = reduced
        ? 1
        : Math.min(1, (performance.now() - started) / 900);
      const t = performance.now() / 1000;

      // edges
      for (const [ai, bi] of edges) {
        const a = nodes[ai];
        const b = nodes[bi];
        const active = hover === ai || hover === bi;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.strokeStyle = active
          ? "rgba(95, 212, 244, 0.55)"
          : "rgba(233, 228, 216, 0.16)";
        ctx!.lineWidth = active ? 1.4 : 1;
        ctx!.globalAlpha = entry;
        ctx!.stroke();
      }

      // synapse pulses
      ctx!.globalAlpha = entry;
      for (const p of pulses) {
        const [ai, bi] = edges[p.e];
        const a = nodes[ai];
        const b = nodes[bi];
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        const glow = Math.sin(p.t * Math.PI); // fade in and out
        ctx!.beginPath();
        ctx!.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(150,225,248,${0.9 * glow})`;
        ctx!.shadowBlur = 10;
        ctx!.shadowColor = "rgba(95,212,244,0.9)";
        ctx!.fill();
        ctx!.shadowBlur = 0;
      }
      ctx!.globalAlpha = 1;

      // nodes — glassy, center-lit orbs with a breathing glow
      nodes.forEach((n, i) => {
        const color = COLORS[n.hue];
        const base = hexToRgb(color);
        const isHover = hover === i;
        const related = hover !== -1 && adjacency.has(`${hover}-${i}`);
        const dimmed = hover !== -1 && !isHover && !related;
        const alpha = entry * (dimmed ? 0.3 : 1);

        const breathe = reduced ? 1 : 1 + Math.sin(t * 1.4 + n.phase) * 0.05;
        const r = n.r * s * (0.6 + 0.4 * entry) * breathe * (isHover ? 1.12 : 1);

        ctx!.globalAlpha = alpha;

        // sonar ripple — a slow expanding ring, like a live signal
        if (!reduced) {
          const rp = (t * 0.32 + n.phase * 0.5) % 1;
          const rr = r + rp * r * 2.6;
          ctx!.beginPath();
          ctx!.arc(n.x, n.y, rr, 0, Math.PI * 2);
          ctx!.strokeStyle = css(base, (1 - rp) * 0.13 * (isHover ? 2.2 : 1));
          ctx!.lineWidth = 1;
          ctx!.stroke();
        }

        // outer glow
        const haloR = r * (isHover ? 4.4 : 3.4);
        const halo = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloR);
        halo.addColorStop(0, css(base, isHover ? 0.5 : 0.34));
        halo.addColorStop(1, css(base, 0));
        ctx!.fillStyle = halo;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, haloR, 0, Math.PI * 2);
        ctx!.fill();

        // orb body — lit from the upper-left for a 3D feel
        const body = ctx!.createRadialGradient(
          n.x - r * 0.34,
          n.y - r * 0.34,
          r * 0.1,
          n.x,
          n.y,
          r,
        );
        body.addColorStop(0, css(lighten(color, 0.62)));
        body.addColorStop(0.55, css(base));
        body.addColorStop(1, css(darken(color, 0.32)));
        ctx!.fillStyle = body;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx!.fill();

        // crisp luminous rim
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx!.strokeStyle = css(lighten(color, 0.7), isHover ? 0.95 : 0.6);
        ctx!.lineWidth = isHover ? 2 : 1.3;
        ctx!.stroke();

        // glassy specular highlight
        ctx!.beginPath();
        ctx!.arc(n.x - r * 0.32, n.y - r * 0.36, r * 0.26, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255,255,255,${0.5 * (isHover ? 1 : 0.8)})`;
        ctx!.fill();

        // the hub gets an extra concentric ring
        if (n.kind === "hub") {
          ctx!.beginPath();
          ctx!.arc(n.x, n.y, r + 5, 0, Math.PI * 2);
          ctx!.strokeStyle = css(lighten(color, 0.4), 0.4);
          ctx!.lineWidth = 1;
          ctx!.stroke();
        }

        // label
        ctx!.font = `${isHover ? 500 : 400} ${isHover ? 12 : 11}px var(--font-plex-mono), monospace`;
        ctx!.textAlign = "center";
        ctx!.fillStyle = isHover
          ? "#e9e4d8"
          : dimmed
            ? "rgba(138,147,166,0.5)"
            : "rgba(138,147,166,0.9)";
        ctx!.fillText(n.label, n.x, n.y + r + 18);
      });
      ctx!.globalAlpha = 1;
    }

    function hitTest(x: number, y: number): number {
      const s = scaleR();
      let best = -1;
      let bestD = Infinity;
      nodes.forEach((n, i) => {
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < n.r * s + 14 && d < bestD) {
          best = i;
          bestD = d;
        }
      });
      return best;
    }

    function updatePulses() {
      if (reduced) return;
      const now = performance.now();
      if (now - lastPulse > 140 && pulses.length < 26 && edges.length) {
        lastPulse = now;
        pulses.push({
          e: (Math.random() * edges.length) | 0,
          t: 0,
          speed: 0.006 + Math.random() * 0.01,
        });
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].t += pulses[i].speed;
        if (pulses[i].t >= 1) pulses.splice(i, 1);
      }
    }

    function loop() {
      if (disposed) return;
      step();
      updatePulses();
      draw();
      raf = requestAnimationFrame(loop);
    }

    function toLocal(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    const onPointerMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointerX = p.x;
      pointerY = p.y;
      if (dragging !== -1) {
        dragMoved += Math.abs(e.movementX) + Math.abs(e.movementY);
        return;
      }
      hover = hitTest(p.x, p.y);
      canvas!.style.cursor =
        hover !== -1 && nodes[hover].href ? "pointer" : "default";
    };

    const onPointerDown = (e: PointerEvent) => {
      const p = toLocal(e);
      pointerX = p.x;
      pointerY = p.y;
      const hit = hitTest(p.x, p.y);
      if (hit !== -1) {
        dragging = hit;
        dragMoved = 0;
        canvas!.setPointerCapture(e.pointerId);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragging === -1) return;
      const n = nodes[dragging];
      const wasDrag = dragMoved > 8;
      dragging = -1;
      canvas!.releasePointerCapture(e.pointerId);
      if (wasDrag) {
        unlock("gardener");
      } else if (n.href) {
        unlock("wanderer");
        router.push(n.href);
      }
    };

    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    started = performance.now();
    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
    };
  }, [router, unlock]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full touch-none"
      aria-label="Interactive knowledge graph: drag nodes to rearrange, click a node to open that section"
      role="application"
    />
  );
}
