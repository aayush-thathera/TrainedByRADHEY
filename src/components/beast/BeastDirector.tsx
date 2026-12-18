"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { AthleteKind } from "@/lib/types";
import { beastStore, type BeastPos } from "./store";

/**
 * Watches elements marked with `data-athlete` and hands the 3D layer its cue:
 * whichever marked element contains the viewport's centre line (the innermost one wins)
 * decides the athlete, its placement and its intensity.
 *
 *   <section data-athlete="overhead" data-athlete-pos="left" data-athlete-intensity="0.6">
 */
export function BeastDirector() {
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let best: HTMLElement | null = null;
      let bestH = Infinity;
      document.querySelectorAll<HTMLElement>("[data-athlete]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid && r.height < bestH) {
          best = el;
          bestH = r.height;
        }
      });
      if (best) {
        const el = best as HTMLElement;
        const kind = el.dataset.athlete as AthleteKind | "none";
        if (kind === "none") beastStore.set({ intensity: 0 });
        else
          beastStore.set({
            athlete: kind,
            pos: (el.dataset.athletePos as BeastPos) || "right",
            intensity: el.dataset.athleteIntensity ? Number(el.dataset.athleteIntensity) : 1,
          });
      } else beastStore.set({ intensity: 0 });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    const t1 = window.setTimeout(update, 250);
    const t2 = window.setTimeout(update, 1000);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      beastStore.set({ hover: null });
    };
  }, [pathname]);

  return null;
}
