"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/format";

/** Words light up from grey to white as the paragraph scrolls through the viewport. */
export function ScrubText({ text, className, accent = [] }: { text: string; className?: string; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll("[data-w]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(words, { opacity: 1 });
        return;
      }
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 48%", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [text]);
  const acc = accent.map((a) => a.toLowerCase());
  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-w className={cn("inline", acc.includes(w.toLowerCase().replace(/[^a-z]/g, "")) && "text-ember")}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}
