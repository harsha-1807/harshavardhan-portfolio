"use client";

import { useScrollProgress } from "@/hooks/useScrollProgress";

const START_FT = 12000;

export function Altimeter() {
  const p = useScrollProgress();
  const landed = p >= 0.99;
  const feet = Math.round((START_FT * (1 - p)) / 100) * 100;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-2 font-mono text-[10px] text-muted sm:flex"
    >
      <span>{START_FT / 1000}k</span>
      <div className="relative h-48 w-px bg-border">
        <span
          className="absolute -left-[3px] h-[7px] w-[7px] rounded-full bg-accent shadow-[0_0_8px_var(--accent)]"
          style={{ top: `calc(${p * 100}% - 3px)` }}
        />
      </div>
      <span>0</span>
      <span className="mt-1 whitespace-nowrap text-center text-xs text-accent">
        {landed ? "LANDED" : `${feet.toLocaleString("en-US")} ft`}
      </span>
    </div>
  );
}
