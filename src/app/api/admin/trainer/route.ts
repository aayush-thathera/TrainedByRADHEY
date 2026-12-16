import type { NextRequest } from "next/server";
import { guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { col, now } from "@/lib/db";
import type { Trainer } from "@/lib/types";
import { trainerSchema } from "@/lib/validators";

export const PUT = handle(async (req: NextRequest) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, trainerSchema);
  if (res) return res;
  await (await col<Trainer>("trainer")).updateOne({ _id: "trainer" }, { $set: { ...data, updatedAt: now() } }, { upsert: true });
  return ok({ ok: true });
});
