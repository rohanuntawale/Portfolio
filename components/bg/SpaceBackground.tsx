"use client";

import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  z: number;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  active: boolean;
}

interface ConstellationNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Dust {
  x: number;
  y: number;
  size: number;
  speed: number;
  angle: number;
  alpha: number;
}

/** Site-wide starfield with parallax, drifting constellation nodes and shooting stars. */
export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId: number;
    let width = 0;
    let height = 0;
    let dpr = 1;

    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / width - 0.5) * 60;
      targetMouseY = (e.clientY / height - 0.5) * 60;
    };
    window.addEventListener("mousemove", onMouseMove);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const stars: Star[] = Array.from({ length: 400 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.3,
      baseAlpha: Math.random() * 0.8 + 0.15,
      twinkleSpeed: Math.random() * 0.05 + 0.01,
      phase: Math.random() * Math.PI * 2,
      z: Math.random() * 0.9 + 0.15,
    }));

    const nodes: ConstellationNode[] = Array.from({ length: 32 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
    }));

    const shootingStars: ShootingStar[] = [];
    const spawnShootingStar = () => {
      shootingStars.push({
        x: Math.random() * width * 1.3 - width * 0.15,
        y: Math.random() * height * 0.5,
        length: Math.random() * 120 + 80,
        speed: Math.random() * 14 + 16,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        opacity: 1,
        active: true,
      });
    };
    for (let i = 0; i < 3; i++) spawnShootingStar();
    let nextShot = performance.now() + 1000;

    const dust: Dust[] = Array.from({ length: 120 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.08 + 0.02,
      angle: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.15 + 0.02,
    }));

    const wrap = (o: { x: number; y: number }) => {
      if (o.x < 0) o.x = width;
      if (o.x > width) o.x = 0;
      if (o.y < 0) o.y = height;
      if (o.y > height) o.y = 0;
    };

    const nebula = (
      coords: [number, number, number, number, number, number],
      stops: [number, string][],
    ) => {
      const g = ctx.createRadialGradient(...coords);
      for (const [at, color] of stops) g.addColorStop(at, color);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    };

    const dot = (x: number, y: number, r: number, fill: string | CanvasGradient) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = (now: number) => {
      mouseX += (targetMouseX - mouseX) * 0.04;
      mouseY += (targetMouseY - mouseY) * 0.04;
      const w = width;
      const h = height;

      ctx.fillStyle = "#05060a";
      ctx.fillRect(0, 0, w, h);

      nebula(
        [w * 0.25 + mouseX * 0.5, h * 0.3 + mouseY * 0.5, w * 0.05, w * 0.35, h * 0.4, w * 0.7],
        [[0, "rgba(18, 38, 78, 0.35)"], [0.4, "rgba(12, 20, 48, 0.18)"], [1, "rgba(5, 6, 10, 0)"]],
      );
      nebula(
        [w * 0.8 + mouseX * 0.4, h * 0.75 + mouseY * 0.4, w * 0.05, w * 0.7, h * 0.65, w * 0.55],
        [[0, "rgba(42, 22, 72, 0.28)"], [0.5, "rgba(16, 18, 40, 0.12)"], [1, "rgba(5, 6, 10, 0)"]],
      );
      nebula(
        [w * 0.5 + mouseX * 0.2, h * 0.5 + mouseY * 0.2, w * 0.1, w * 0.55, h * 0.5, w * 0.6],
        [[0, "rgba(10, 12, 28, 0.22)"], [0.6, "rgba(6, 8, 20, 0.08)"], [1, "rgba(5, 6, 10, 0)"]],
      );

      for (const d of dust) {
        d.x += Math.cos(d.angle) * d.speed;
        d.y += Math.sin(d.angle) * d.speed;
        wrap(d);
        dot(d.x, d.y, d.size, `rgba(95, 212, 244, ${d.alpha})`);
      }

      for (const s of stars) {
        s.phase += s.twinkleSpeed;
        const a = Math.max(0.08, Math.min(1, s.baseAlpha + Math.sin(s.phase) * 0.35));
        const x = (s.x + mouseX * s.z + w) % w;
        const y = (s.y + mouseY * s.z + h) % h;
        dot(x, y, s.size * s.z, `rgba(240, 248, 255, ${a})`);
        if (s.size > 1.7 && a > 0.85) {
          ctx.strokeStyle = `rgba(95, 212, 244, ${a * 0.5})`;
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.moveTo(x - 5, y);
          ctx.lineTo(x + 5, y);
          ctx.moveTo(x, y - 5);
          ctx.lineTo(x, y + 5);
          ctx.stroke();
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        wrap(n);
        const x = n.x + mouseX * 0.35;
        const y = n.y + mouseY * 0.35;
        dot(x, y, 2.2, "rgba(95, 212, 244, 0.85)");
        for (let j = i + 1; j < nodes.length; j++) {
          const ox = nodes[j].x + mouseX * 0.35;
          const oy = nodes[j].y + mouseY * 0.35;
          const dist = Math.hypot(x - ox, y - oy);
          if (dist < 160) {
            ctx.strokeStyle = `rgba(95, 212, 244, ${(1 - dist / 160) * 0.28})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(ox, oy);
            ctx.stroke();
          }
        }
      }

      if (now > nextShot) {
        spawnShootingStar();
        nextShot = now + Math.random() * 2800 + 1400;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        if (!s.active) continue;
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;
        s.opacity -= 0.012;
        if (s.opacity <= 0 || s.x > w + 150 || s.y > h + 150) {
          shootingStars.splice(i, 1);
          continue;
        }
        const tx = s.x - Math.cos(s.angle) * s.length;
        const ty = s.y - Math.sin(s.angle) * s.length;
        const trail = ctx.createLinearGradient(tx, ty, s.x, s.y);
        trail.addColorStop(0, "rgba(95, 212, 244, 0)");
        trail.addColorStop(0.5, `rgba(120, 220, 250, ${s.opacity * 0.6})`);
        trail.addColorStop(0.85, `rgba(200, 235, 255, ${s.opacity * 0.9})`);
        trail.addColorStop(1, `rgba(255, 255, 255, ${s.opacity})`);
        ctx.strokeStyle = trail;
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        dot(s.x, s.y, 2, `rgba(255, 255, 255, ${s.opacity})`);
        const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 8);
        glow.addColorStop(0, `rgba(95, 212, 244, ${s.opacity * 0.6})`);
        glow.addColorStop(1, "rgba(95, 212, 244, 0)");
        dot(s.x, s.y, 8, glow);
      }

      animId = requestAnimationFrame(render);
    };

    if (reducedMotion) {
      ctx.fillStyle = "#05060a";
      ctx.fillRect(0, 0, width, height);
      for (const s of stars) dot(s.x, s.y, s.size * s.z, `rgba(240, 248, 255, ${s.baseAlpha})`);
    } else {
      animId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
      style={{ willChange: "transform" }}
    />
  );
}
