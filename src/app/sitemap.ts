import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { getPrograms } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const programs = await getPrograms();
  const now = new Date();
  const staticPages = ["", "/programs", "/pricing", "/about", "/book", "/youth/enquiry", "/privacy", "/terms"].map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : p === "/programs" || p === "/pricing" ? 0.9 : 0.6,
  }));
  return [
    ...staticPages,
    ...programs.map((p) => ({ url: `${SITE_URL}/programs/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
