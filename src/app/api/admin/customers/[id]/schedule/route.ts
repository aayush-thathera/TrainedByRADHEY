import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { col, findOne, now } from "@/lib/db";
import type { Schedule, User } from "@/lib/types";
import { scheduleSchema } from "@/lib/validators";

export const PUT = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  if (!(await findOne<User>("users", { _id: id }))) return fail(404, "Customer not found.");
  const { data, res } = await parseBody(req, scheduleSchema);
  if (res) return res;
  await (await col<Schedule>("schedules")).updateOne({ _id: id }, { $set: { userId: id, days: data.days, updatedAt: now() } }, { upsert: true });
  return ok({ ok: true });
});
