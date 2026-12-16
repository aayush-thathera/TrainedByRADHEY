"use client";

import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/format";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fade + rise when the block enters the viewport. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "li" | "section" | "article" | "span" | "p";
}) {
  const reduce = useReducedMotion();
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

const wordVariants: Variants = {
  hidden: { y: "110%" },
  show: (i: number) => ({ y: "0%", transition: { duration: 1.05, ease: EASE, delay: i * 0.06 } }),
};

/** Masked word-by-word reveal for headlines. Lines are separated with "\n". */
export function SplitReveal({
  text,
  className,
  lineClasses,
  as: Tag = "h2",
  delay = 0,
  immediate = false,
  highlight,
}: {
  text: string;
  className?: string;
  /** Extra classes per line (by index). */
  lineClasses?: string[];
  as?: ElementType;
  delay?: number;
  immediate?: boolean;
  /** Words (case-insensitive) rendered in ember. */
  highlight?: string[];
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const show = immediate || inView;
  const lines = text.split("\n");
  let idx = Math.round(delay / 0.06);
  const hl = (highlight ?? []).map((w) => w.toLowerCase());
  return (
    <Tag ref={ref} className={className} aria-label={text.replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <span key={li} className={cn("block", lineClasses?.[li])} aria-hidden="true">
          {line.split(" ").map((w, wi) => {
            const i = idx++;
            const isHl = hl.includes(w.toLowerCase().replace(/[^a-z]/g, ""));
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className={cn("inline-block", isHl && "text-ember")}
                  custom={i}
                  variants={wordVariants}
                  initial={reduce ? false : "hidden"}
                  animate={show ? "show" : "hidden"}
                >
                  {w}
                  {wi < line.split(" ").length - 1 ? " " : ""}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

/** Animated counter that runs when visible. */
export function Counter({ value, suffix = "", className, duration = 1.8 }: { value: number; suffix?: string; className?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / (duration * 1000));
      setN(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  return (
    <span ref={ref} className={className}>
      {n.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** Clip-path image/box reveal. */
export function ClipReveal({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ duration: 1.3, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function SectionLabel({ index, children, className }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      {index && <span className="font-display text-sm font-bold text-ember">{index}</span>}
      <span className="h-px w-10 bg-ember/60" />
      <span className="eyebrow">{children}</span>
    </div>
  );
}
