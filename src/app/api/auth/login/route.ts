import type { NextRequest } from "next/server";
import { fail, guardPublic, handle, ok, parseBody } from "@/lib/api";
import { createSession, verifyPassword } from "@/lib/auth";
import { findOne } from "@/lib/db";
import { ensureSeed } from "@/lib/data";
import type { User } from "@/lib/types";
import { loginSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const blocked = guardPublic(req, "login", 10, 15 * 60 * 1000);
  if (blocked) return blocked;
  const { data, res } = await parseBody(req, loginSchema);
  if (res) return res;
  await ensureSeed();
  const user = await findOne<User>("users", { email: data.email });
  // Same message for unknown email and wrong password.
  if (!user || !(await verifyPassword(data.password, user.passwordHash))) return fail(401, "Incorrect email or password.");
  await createSession(user);
  return ok({ role: user.role });
});
