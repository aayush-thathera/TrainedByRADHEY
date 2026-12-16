import type { NextRequest } from "next/server";
import { z } from "zod";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { findOne, updateOne } from "@/lib/db";
import type { User } from "@/lib/types";

const roleSchema = z.object({ role: z.enum(["customer", "admin"]) });

export const PATCH = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  const { data, res } = await parseBody(req, roleSchema);
  if (res) return res;
  if (id === g.user._id && data.role !== "admin") return fail(400, "You can't remove your own admin access.");
  if (!(await findOne<User>("users", { _id: id }))) return fail(404, "User not found.");
  await updateOne<User>("users", id, { role: data.role });
  return ok({ ok: true });
});
