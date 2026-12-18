"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type Particle = { x: number; y: number; vx: number; vy: number; life: number; size: number };
type Chute = { x: number; y: number; life: number; sway: number };

const PARTICLES_PER_CLICK = 14;
const LIFE_MS = 1200;

/**
 * Particle burst + a tiny parachute wherever the user clicks.
 * The canvas never takes pointer events and the listener is passive,
 * so links and buttons underneath behave exactly as before.
 */
export function ClickEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#7ee787";
    let particles: Particle[] = [];
    let chutes: Chute[] = [];
    let frame = 0;
    let last = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawChute = (c: Chute) => {
      const alpha = Math.max(0, c.life / LIFE_MS);
      const x = c.x + Math.sin((1 - c.life / LIFE_MS) * Math.PI * 2) * c.sway;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = accent;
      ctx.fillStyle = accent;
      ctx.lineWidth = 1;
      // canopy
      ctx.beginPath();
      ctx.arc(x, c.y, 9, Math.PI, 0);
      ctx.fill();
      // lines
      ctx.beginPath();
      ctx.moveTo(x - 9, c.y);
      ctx.lineTo(x, c.y + 13);
      ctx.moveTo(x + 9, c.y);
      ctx.lineTo(x, c.y + 13);
      ctx.stroke();
      // jumper
      ctx.beginPath();
      ctx.arc(x, c.y + 15, 2, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - (last || now));
      last = now;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particles = particles.filter((p) => (p.life -= dt) > 0);
      chutes = chutes.filter((c) => (c.life -= dt) > 0);

      ctx.fillStyle = accent;
      for (const p of particles) {
        p.vy += 0.0006 * dt; // gravity
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = p.life / LIFE_MS;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const c of chutes) {
        c.y += 0.03 * dt; // slow descent
        drawChute(c);
      }
      ctx.globalAlpha = 1;

      frame = particles.length || chutes.length ? requestAnimationFrame(tick) : 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      for (let i = 0; i < PARTICLES_PER_CLICK; i++) {
        const angle = (Math.PI * 2 * i) / PARTICLES_PER_CLICK + Math.random() * 0.4;
        const speed = 0.08 + Math.random() * 0.14;
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.05,
          life: LIFE_MS * (0.6 + Math.random() * 0.4),
          size: 1.5 + Math.random() * 1.5,
        });
      }
      chutes.push({ x: e.clientX, y: e.clientY - 18, life: LIFE_MS, sway: 6 + Math.random() * 6 });
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [reduced]);

  if (reduced) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
