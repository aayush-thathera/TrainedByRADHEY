"use client";

import { createContext, useContext } from "react";
import type { AthleteKind, ProgramCategory } from "@/lib/types";

export interface NavProgram {
  slug: string;
  name: string;
  category: ProgramCategory;
  athlete: AthleteKind;
  tagline: string;
  whatsappMessage: string;
}

export interface SiteContextValue {
  brandName: string;
  brandTagline: string;
  whatsapp: string;
  whatsappConfigured: boolean;
  programs: NavProgram[];
  razorpay: boolean;
  user: { name: string; role: "customer" | "admin" } | null;
}

const Ctx = createContext<SiteContextValue | null>(null);

export function SiteProvider({ value, children }: { value: SiteContextValue; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSite must be used inside <SiteProvider>");
  return v;
}
