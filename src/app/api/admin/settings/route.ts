import type { NextRequest } from "next/server";
import { guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { col, now } from "@/lib/db";
import type { SiteSettings } from "@/lib/types";
import { settingsSchema } from "@/lib/validators";

export const PUT = handle(async (req: NextRequest) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, settingsSchema);
  if (res) return res;
  await (await col<SiteSettings>("settings")).updateOne({ _id: "site" }, { $set: { ...data, updatedAt: now() } }, { upsert: true });
  return ok({ ok: true });
});
