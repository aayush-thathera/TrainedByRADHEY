"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/format";

/** Sticky in-page navigation with scroll-spy. */
export function SubNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const onScroll = () => {
      let current = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) current = it.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);
  return (
    <nav aria-label="On this page" className="sticky top-0 z-30 border-y border-white/[0.07] bg-ink/85 backdrop-blur-xl">
      <div className="container-x no-scrollbar flex gap-1 overflow-x-auto" data-lenis-prevent>
        {items.map((it) => (
          <a
            key={it.id}
            href={`#${it.id}`}
            className={cn(
              "relative shrink-0 px-4 py-4 text-[0.68rem] font-extrabold uppercase tracking-[0.18em] transition-colors",
              active === it.id ? "text-white" : "text-mute hover:text-white",
            )}
          >
            {it.label}
            <span className={cn("absolute inset-x-4 bottom-0 h-0.5 bg-ember transition-transform duration-300", active === it.id ? "scale-x-100" : "scale-x-0")} />
          </a>
        ))}
      </div>
    </nav>
  );
}

/** Mobile bottom CTA (leaves room for the floating WhatsApp button). */
export function MobileCta({ href, label }: { href: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className={cn("fixed bottom-4 left-4 right-24 z-[65] transition-all duration-500 sm:hidden", show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0")}>
      <a href={href} className="flex h-14 items-center justify-center bg-ember text-xs font-extrabold uppercase tracking-[0.16em] text-black shadow-[0_10px_40px_-10px_rgba(255,107,0,0.7)]">
        {label}
      </a>
    </div>
  );
}
