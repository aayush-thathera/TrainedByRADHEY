import type { NextRequest } from "next/server";
import { guardUser, handle, ok, parseBody } from "@/lib/api";
import { updateOne } from "@/lib/db";
import type { User } from "@/lib/types";
import { profileSchema } from "@/lib/validators";

export const PATCH = handle(async (req: NextRequest) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, profileSchema);
  if (res) return res;
  await updateOne<User>("users", g.user._id, data);
  return ok({ ok: true });
});
