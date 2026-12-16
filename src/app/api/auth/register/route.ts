import type { NextRequest } from "next/server";
import { fail, guardPublic, handle, ok, parseBody } from "@/lib/api";
import { createSession, hashPassword } from "@/lib/auth";
import { findOne, insertOne, now } from "@/lib/db";
import { ensureSeed } from "@/lib/data";
import type { User } from "@/lib/types";
import { registerSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const blocked = guardPublic(req, "register", 5, 60 * 60 * 1000);
  if (blocked) return blocked;
  const { data, res } = await parseBody(req, registerSchema);
  if (res) return res;
  await ensureSeed();
  if (await findOne<User>("users", { email: data.email }))
    return fail(409, "An account with this email already exists. Try logging in.", { email: "This email is already registered" });
  const user = await insertOne<User>("users", {
    email: data.email,
    passwordHash: await hashPassword(data.password),
    name: data.name,
    phone: data.phone,
    role: "customer",
    age: null,
    goals: "",
    createdAt: now(),
  });
  await createSession(user);
  return ok({ role: user.role }, 201);
});
