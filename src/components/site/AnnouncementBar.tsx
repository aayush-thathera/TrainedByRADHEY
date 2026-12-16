"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Close } from "@/components/ui/icons";

export function AnnouncementBar({ text, linkLabel, linkHref }: { text: string; linkLabel: string; linkHref: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("bf_announce") === text) setOpen(false);
    } catch {
      /* storage unavailable */
    }
  }, [text]);
  if (!open || !text) return null;
  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem("bf_announce", text);
    } catch {
      /* ignore */
    }
  };
  return (
    <div className="relative z-[51] bg-ember text-black">
      <p className="container-x py-2 pr-10 text-center text-[0.62rem] font-bold uppercase leading-relaxed tracking-[0.12em] sm:text-[0.72rem] sm:tracking-[0.14em]">
        <span className="mr-3 hidden h-1.5 w-1.5 translate-y-[-2px] rounded-full bg-black align-middle sm:inline-block" />
        {text}
        {linkLabel && linkHref && (
          <Link href={linkHref} className="ml-3 whitespace-nowrap underline decoration-2 underline-offset-4 hover:no-underline">
            {linkLabel} →
          </Link>
        )}
      </p>
      <button type="button" onClick={dismiss} aria-label="Dismiss announcement" className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center">
        <Close size={16} />
      </button>
    </div>
  );
}
