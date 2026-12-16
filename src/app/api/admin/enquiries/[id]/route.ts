import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { deleteOne, updateOne, type WithStringId } from "@/lib/db";
import { requestUpdateSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: NextRequest, { params }: Ctx) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  const { data, res } = await parseBody(req, requestUpdateSchema);
  if (res) return res;
  const doc = await updateOne<WithStringId>("enquiries", id, data as Partial<WithStringId>);
  return doc ? ok(doc) : fail(404, "Not found.");
});

export const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  return (await deleteOne("enquiries", id)) ? ok({ ok: true }) : fail(404, "Not found.");
});
