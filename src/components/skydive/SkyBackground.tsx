"use client";

import { useScrollProgress } from "@/hooks/useScrollProgress";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Sky colour keyframes [progress, top colour, bottom colour].
// Start colours are deep enough that the light page text keeps >= 4.5:1 contrast.
const STOPS: [number, string, string][] = [
  [0, "#0e2c52", "#1f4f86"], // high-altitude day sky
  [0.45, "#1f2a55", "#7a4a6e"], // dusk
  [0.75, "#111827", "#2a2238"], // night
  [1, "#0b0d10", "#12151a"], // ground: matches --background / --surface
];

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${m(r1, r2)}, ${m(g1, g2)}, ${m(b1, b2)})`;
}

function skyAt(p: number): [string, string] {
  for (let i = 1; i < STOPS.length; i++) {
    const [p0, t0, b0] = STOPS[i - 1];
    const [p1, t1, b1] = STOPS[i];
    if (p <= p1) {
      const t = (p - p0) / (p1 - p0);
      return [mix(t0, t1, t), mix(b0, b1, t)];
    }
  }
  return [STOPS[STOPS.length - 1][1], STOPS[STOPS.length - 1][2]];
}

type Cloud = { x: number; y: number; w: number; o: number };

// Deterministic layout (no Math.random) so server and client render the same.
function makeClouds(count: number, seed: number): Cloud[] {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: count }, () => ({
    x: rnd() * 110 - 10, // vw
    y: rnd() * 300, // vh, spread over three screens
    w: 12 + rnd() * 26, // vw
    o: 0.08 + rnd() * 0.18,
  }));
}

// Far layers move slowly, near layers fast: parallax as you fall.
const LAYERS = [
  { clouds: makeClouds(9, 7), speed: 120, blur: 18, drift: "sky-drift-slow" },
  { clouds: makeClouds(7, 42), speed: 200, blur: 10, drift: "sky-drift" },
  { clouds: makeClouds(5, 99), speed: 300, blur: 4, drift: "sky-drift-fast" },
];

export function SkyBackground() {
  const p = useScrollProgress();
  const reduced = useReducedMotion();
  const [top, bottom] = skyAt(p);
  // Clouds thin out as you approach the ground.
  const cloudFade = 1 - Math.max(0, (p - 0.7) / 0.3);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{ background: `linear-gradient(to bottom, ${top}, ${bottom})` }}
    >
      {LAYERS.map((layer, i) => (
        <div
          key={i}
          className={`absolute inset-x-0 top-0 h-[300vh] ${reduced ? "" : layer.drift}`}
          style={{
            transform: reduced ? undefined : `translate3d(0, ${-p * layer.speed}vh, 0)`,
            opacity: cloudFade,
          }}
        >
          {layer.clouds.map((c, j) => (
            // A cloud is three overlapping puffs: big middle, smaller sides.
            <span
              key={j}
              className="absolute"
              style={{
                left: `${c.x}vw`,
                top: `${c.y}vh`,
                width: `${c.w}vw`,
                height: `${c.w * 0.45}vw`,
                opacity: c.o,
                filter: `blur(${layer.blur}px)`,
              }}
            >
              <span className="absolute bottom-0 left-0 h-[55%] w-[45%] rounded-full bg-white" />
              <span className="absolute bottom-0 left-[22%] h-full w-[55%] rounded-full bg-white" />
              <span className="absolute bottom-0 right-0 h-[65%] w-[42%] rounded-full bg-white" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
