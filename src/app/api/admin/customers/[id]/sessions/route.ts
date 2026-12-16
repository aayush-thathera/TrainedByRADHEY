import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { findOne, insertOne, now } from "@/lib/db";
import type { TrainingSession, User } from "@/lib/types";
import { sessionSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  if (!(await findOne<User>("users", { _id: id }))) return fail(404, "Customer not found.");
  const { data, res } = await parseBody(req, sessionSchema);
  if (res) return res;
  return ok(await insertOne<TrainingSession>("sessions", { ...data, userId: id, loggedBy: "coach", createdAt: now() }), 201);
});
