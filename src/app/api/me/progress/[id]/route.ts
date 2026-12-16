import type { NextRequest } from "next/server";
import { fail, guardUser, handle, ok } from "@/lib/api";
import { col } from "@/lib/db";
import type { ProgressEntry } from "@/lib/types";

export const DELETE = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { id } = await params;
  const c = await col<ProgressEntry>("progress");
  const r = await c.deleteOne({ _id: id, userId: g.user._id });
  return r.deletedCount ? ok({ ok: true }) : fail(404, "Entry not found.");
});
