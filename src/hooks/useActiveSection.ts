"use client";

import { useEffect, useState } from "react";
import type { SectionId } from "@/components/agent/brain";

const IDS: SectionId[] = ["about", "experience", "projects", "skills", "contact"];

/** The section crossing the middle of the viewport; "top" above the first one. */
export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>("top");

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      let current: SectionId = "top";
      for (const id of IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mid) current = id;
      }
      // At the very bottom the last section may never reach mid-screen.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = "contact";
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return active;
}
