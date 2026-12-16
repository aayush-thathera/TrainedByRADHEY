"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ClawMark } from "@/components/ui/icons";

/**
 * First-visit loading sequence (once per browser session, ~1.1s).
 * Server-rendered so there is no flash; an inline script hides it instantly for returning visitors.
 */
const w = () => window as unknown as { __bfLoaded?: boolean };

/** True once the preloader has finished (or was skipped). */
export function useSiteLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (w().__bfLoaded) return setLoaded(true);
    const on = () => setLoaded(true);
    window.addEventListener("bf:loaded", on);
    return () => window.removeEventListener("bf:loaded", on);
  }, []);
  return loaded;
}

export function Preloader({ brand }: { brand: string }) {
  const [done, setDone] = useState(false);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!done) return;
    w().__bfLoaded = true;
    window.dispatchEvent(new Event("bf:loaded"));
  }, [done]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("bf_loaded") === "1";
      sessionStorage.setItem("bf_loaded", "1");
    } catch {
      /* ignore */
    }
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1000);
      setN(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => setDone(true), 150);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <AnimatePresence>
        {!done && (
          <motion.div
            id="bf-preloader"
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            aria-hidden="true"
          >
            <ClawMark size={64} className="text-ember" />
            <p className="mt-6 font-display text-3xl font-extrabold tracking-[0.3em]">{brand}</p>
            <div className="mt-8 h-px w-48 overflow-hidden bg-white/10">
              <div className="h-full bg-ember transition-[width] duration-75" style={{ width: `${n}%` }} />
            </div>
            <p className="mt-4 font-display text-sm font-bold tabular-nums text-mute">{String(n).padStart(3, "0")}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
