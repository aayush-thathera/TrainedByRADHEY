import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { BODY_PARTS, EXERCISES, partsFor } from "@/content/exercises";
import { getPrograms } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const programs = await getPrograms();
  const now = new Date();
  const staticPages = ["", "/programs", "/body-workout", "/pricing", "/about", "/book", "/youth/enquiry", "/privacy", "/terms"].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : p === "/programs" || p === "/pricing" ? 0.9 : 0.6,
  }));
  return [
    ...staticPages,
    ...programs.map((p) => ({ url: `${SITE_URL}/programs/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...BODY_PARTS.map((p) => ({ url: `${SITE_URL}/body-workout/${p.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...Object.keys(EXERCISES).map((s) => ({ url: `${SITE_URL}/body-workout/${partsFor(s)[0].id}/${s}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
