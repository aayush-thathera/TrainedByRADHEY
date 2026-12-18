"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ATHLETES } from "@/config/athletes";
import { cn } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ArrowUpRight, ChevronDown, ClawMark, Close, Menu } from "@/components/ui/icons";
import { getLenis } from "./SmoothScroll";
import { useSite } from "./SiteProvider";

const LINKS = [
  { href: "/body-workout", label: "Body Workout" },
  { href: "/programs/hyrox-training", label: "HYROX" },
  { href: "/programs/youth-fitness", label: "Youth" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

export function Logo({ className }: { className?: string }) {
  const { brandName } = useSite();
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label={`${brandName} — home`}>
      <ClawMark size={30} className="text-ember transition-transform duration-500 group-hover:-rotate-12" />
      <span className="font-display text-[1.45rem] font-extrabold leading-none tracking-[0.06em]">{brandName}</span>
    </Link>
  );
}

export function Header() {
  const { programs, user } = useSite();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const lastY = useRef(0);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 320 && y > lastY.current + 4 && !mega);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mega]);

  useEffect(() => {
    setMega(false);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const l = getLenis();
    if (mobile) {
      l?.stop();
      document.body.style.overflow = "hidden";
    } else {
      l?.start();
      document.body.style.overflow = "";
    }
  }, [mobile]);

  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [mega]);

  const adult = programs.filter((p) => p.category === "adult");
  const youth = programs.filter((p) => p.category === "youth");
  const account = user ? (user.role === "admin" ? { href: "/admin", label: "Admin" } : { href: "/dashboard", label: "Dashboard" }) : { href: "/login", label: "Login" };

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-[transform,background,border-color] duration-500 ease-[var(--ease-expo)]",
          hidden && !mobile ? "-translate-y-full" : "translate-y-0",
          scrolled || mega ? "border-b border-white/[0.06] bg-ink/80 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex" ref={megaRef}>
            <button
              type="button"
              aria-expanded={mega}
              aria-controls="mega-menu"
              onClick={() => setMega((v) => !v)}
              className={cn("flex items-center gap-1.5 px-4 py-2 text-[0.78rem] font-bold uppercase tracking-[0.16em] transition-colors hover:text-ember", mega && "text-ember")}
            >
              Programs <ChevronDown size={14} className={cn("transition-transform", mega && "rotate-180")} />
            </button>
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "px-4 py-2 text-[0.78rem] font-bold uppercase tracking-[0.16em] transition-colors hover:text-ember",
                  (pathname === l.href || pathname.startsWith(`${l.href}/`)) && "text-ember",
                )}
              >
                {l.label}
              </Link>
            ))}

            <AnimatePresence>
              {mega && (
                <motion.div
                  id="mega-menu"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-0 top-full border-b border-white/[0.06] bg-ink/95 backdrop-blur-xl"
                  data-lenis-prevent
                >
                  <div className="container-x grid grid-cols-12 gap-10 py-10">
                    <div className="col-span-8">
                      <p className="eyebrow mb-6">Adult programs · 18+</p>
                      <ul className="grid grid-cols-2 gap-x-10">
                        {adult.map((p, i) => (
                          <li key={p.slug}>
                            <Link
                              href={`/programs/${p.slug}`}
                              className="group flex items-center justify-between border-b border-white/[0.07] py-3.5 transition-colors hover:border-ember/50"
                            >
                              <span className="flex items-baseline gap-4">
                                <span className="font-display text-sm font-bold text-mute">{String(i + 1).padStart(2, "0")}</span>
                                <span className="font-display text-2xl font-bold uppercase tracking-wide transition-colors group-hover:text-ember">{p.name}</span>
                              </span>
                              <span className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-mute">{ATHLETES[p.athlete].name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="col-span-4 flex flex-col gap-4">
                      <p className="eyebrow">Youth · 10–18</p>
                      {youth.map((p) => (
                        <Link key={p.slug} href={`/programs/${p.slug}`} className="group relative overflow-hidden border border-white/10 bg-coal p-6 transition-colors hover:border-ember/60">
                          <span className="font-display text-3xl font-extrabold uppercase leading-none">{p.name}</span>
                          <p className="mt-3 text-sm text-mute">{p.tagline} Safe, supervised, age-appropriate.</p>
                          <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ember">
                            Explore <ArrowUpRight size={14} />
                          </span>
                        </Link>
                      ))}
                      <Link href="/youth/enquiry" className="text-xs font-bold uppercase tracking-[0.18em] text-mute hover:text-white">
                        Parent enquiry form →
                      </Link>
                      <Link href="/programs" className="mt-auto text-xs font-bold uppercase tracking-[0.18em] text-mute hover:text-white">
                        View all programs →
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </nav>

          <div className="flex items-center gap-2">
            <Link href={account.href} className="hidden px-3 py-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-mute transition-colors hover:text-white md:block">
              {account.label}
            </Link>
            <div className="hidden sm:block">
              <Button href="/book" size="sm">
                Book consultation
              </Button>
            </div>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center lg:hidden"
              aria-label={mobile ? "Close menu" : "Open menu"}
              aria-expanded={mobile}
              onClick={() => setMobile((v) => !v)}
            >
              {mobile ? <Close size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobile && (
          <motion.div
            className="fixed inset-0 z-40 overflow-y-auto bg-ink pt-[calc(var(--header-h)+1rem)] lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <nav aria-label="Mobile" className="container-x flex min-h-full flex-col pb-10">
              {[{ href: "/programs", label: "Programs" }, ...LINKS, { href: "/book", label: "Book" }, account].map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                  <Link href={l.href} className="flex items-center justify-between border-b border-white/[0.07] py-4 font-display text-[2.6rem] font-extrabold uppercase leading-none">
                    {l.label}
                    <ArrowUpRight size={22} className="text-ember" />
                  </Link>
                </motion.div>
              ))}
              <p className="eyebrow mt-10 mb-3">All programs</p>
              <div className="flex flex-wrap gap-2">
                {programs.map((p) => (
                  <Link key={p.slug} href={`/programs/${p.slug}`} className="border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-mute hover:border-ember hover:text-white">
                    {p.name}
                  </Link>
                ))}
              </div>
              <div className="mt-10">
                <Button href="/book" size="lg" className="w-full" arrow>
                  Start your transformation
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
