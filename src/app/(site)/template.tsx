"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";

let hasMounted = false;

/** Page transition: an ember curtain lifts off the incoming page. Skipped on the very first load. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animate = hasMounted && !reduce;
  useEffect(() => {
    hasMounted = true;
  }, []);
  return (
    <>
      {animate && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[95] origin-top bg-ember"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        />
      )}
      <motion.div initial={animate ? { opacity: 0, y: 24 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </>
  );
}
