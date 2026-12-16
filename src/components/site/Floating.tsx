"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WA_MESSAGES } from "@/config/site";
import { waHref } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useSite } from "./SiteProvider";

/** Floating WhatsApp button — message adapts to the program page being viewed. */
export function WhatsAppFloat() {
  const { whatsapp, programs } = useSite();
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 1400);
    return () => clearTimeout(t);
  }, []);
  const slug = pathname.startsWith("/programs/") ? pathname.split("/")[2] : null;
  const program = slug ? programs.find((p) => p.slug === slug) : null;
  const message = program?.whatsappMessage ?? (pathname.startsWith("/youth") ? WA_MESSAGES.youth : pathname === "/pricing" ? WA_MESSAGES.pricing : WA_MESSAGES.general);

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href={waHref(whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="group fixed right-4 bottom-4 z-[70] flex items-center gap-3 sm:right-6 sm:bottom-6"
        >
          <span className="pointer-events-none hidden translate-x-2 rounded-sm bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-black opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
            Chat on WhatsApp
          </span>
          <span className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_40px_-8px_rgba(37,211,102,0.6)] transition-transform duration-300 group-hover:scale-110">
            <span className="absolute inset-0 rounded-full bg-[#25D366] animate-pulse-ring" />
            <WhatsAppIcon size={28} className="relative" />
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}

/** Custom cursor (desktop, fine pointer only). */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine);
    if (!fine) return;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, big = false;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement | null;
      big = !!t?.closest("a, button, [data-cursor], input, select, textarea, label");
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${big ? 1.9 : 1})`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  if (!enabled) return null;
  return (
    <>
      <div ref={dot} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[90] -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-ember" />
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[90] -mt-4 -ml-4 h-8 w-8 rounded-full border border-ember/70 transition-[scale] duration-300"
        style={{ transition: "scale 0.3s" }}
      />
    </>
  );
}

/** Development-only reminder when the WhatsApp number is still a placeholder. */
export function DevNotice() {
  const { whatsappConfigured } = useSite();
  const [open, setOpen] = useState(true);
  if (process.env.NODE_ENV === "production" || whatsappConfigured || !open) return null;
  return (
    <div className="fixed bottom-4 left-4 z-[80] max-w-xs border border-ember/50 bg-coal p-3 text-xs text-mute shadow-2xl">
      <p>
        <b className="text-ember">Dev notice:</b> WhatsApp number is a placeholder. Set <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> or Admin › Settings.
      </p>
      <button className="mt-2 font-bold text-white underline" onClick={() => setOpen(false)}>
        Dismiss
      </button>
    </div>
  );
}
