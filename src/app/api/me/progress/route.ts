import type { NextRequest } from "next/server";
import { guardUser, handle, ok, parseBody } from "@/lib/api";
import { insertOne, now } from "@/lib/db";
import type { ProgressEntry } from "@/lib/types";
import { progressSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, progressSchema);
  if (res) return res;
  const entry = await insertOne<ProgressEntry>("progress", { ...data, userId: g.user._id, createdAt: now() });
  return ok(entry, 201);
});
