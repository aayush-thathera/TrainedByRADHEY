import type { NextRequest } from "next/server";
import { fail, guardUser, handle, ok } from "@/lib/api";
import { col } from "@/lib/db";
import type { TrainingSession } from "@/lib/types";

export const DELETE = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { id } = await params;
  const c = await col<TrainingSession>("sessions");
  const r = await c.deleteOne({ _id: id, userId: g.user._id, loggedBy: "self" });
  return r.deletedCount ? ok({ ok: true }) : fail(404, "Session not found (coach-logged sessions can only be removed by your coach).");
});
