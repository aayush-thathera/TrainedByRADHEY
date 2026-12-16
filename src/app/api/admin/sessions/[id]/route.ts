import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok } from "@/lib/api";
import { deleteOne } from "@/lib/db";

export const DELETE = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  return (await deleteOne("sessions", id)) ? ok({ ok: true }) : fail(404, "Session not found.");
});
