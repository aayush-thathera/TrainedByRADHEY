import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { deleteOne, updateOne } from "@/lib/db";
import type { Membership } from "@/lib/types";
import { membershipUpdateSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  const { data, res } = await parseBody(req, membershipUpdateSchema);
  if (res) return res;
  const m = await updateOne<Membership>("memberships", id, data);
  return m ? ok(m) : fail(404, "Membership not found.");
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  return (await deleteOne("memberships", id)) ? ok({ ok: true }) : fail(404, "Membership not found.");
});
