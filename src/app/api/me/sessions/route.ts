import type { NextRequest } from "next/server";
import { guardUser, handle, ok, parseBody } from "@/lib/api";
import { insertOne, now } from "@/lib/db";
import type { TrainingSession } from "@/lib/types";
import { sessionSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, sessionSchema);
  if (res) return res;
  const s = await insertOne<TrainingSession>("sessions", { ...data, userId: g.user._id, loggedBy: "self", createdAt: now() });
  return ok(s, 201);
});
