import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { hashPassword, toPublicUser } from "@/lib/auth";
import { findOne, insertOne, now } from "@/lib/db";
import type { User } from "@/lib/types";
import { customerCreateSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, customerCreateSchema);
  if (res) return res;
  if (await findOne<User>("users", { email: data.email })) return fail(409, "A user with this email already exists.", { email: "Email already registered" });
  const u = await insertOne<User>("users", {
    email: data.email,
    passwordHash: await hashPassword(data.password),
    name: data.name,
    phone: data.phone,
    role: "customer",
    age: null,
    goals: "",
    createdAt: now(),
  });
  return ok(toPublicUser(u), 201);
});
