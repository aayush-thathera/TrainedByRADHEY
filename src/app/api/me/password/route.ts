import type { NextRequest } from "next/server";
import { fail, guardUser, handle, ok, parseBody } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { findOne, updateOne } from "@/lib/db";
import type { User } from "@/lib/types";
import { passwordChangeSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, passwordChangeSchema);
  if (res) return res;
  const u = await findOne<User>("users", { _id: g.user._id });
  if (!u || !(await verifyPassword(data.current, u.passwordHash))) return fail(400, "Current password is incorrect.", { current: "Current password is incorrect" });
  await updateOne<User>("users", u._id, { passwordHash: await hashPassword(data.next) });
  return ok({ ok: true });
});
