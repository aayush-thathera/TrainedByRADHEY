import "server-only";
import type { NextRequest } from "next/server";
import type { ZodType } from "zod";
import { fail, guardAdmin, handle, ok, parseBody } from "./api";
import { deleteOne, findOne, insertOne, now, updateOne, type WithStringId } from "./db";

type Hook<D> = (data: D, id?: string) => Promise<Response | void>;
type Ctx = { params: Promise<{ id: string }> };

/** Admin-only create route for a collection. */
export function createRoute<D extends object>(name: string, schema: ZodType<D>, opts: { validate?: Hook<D>; stamp?: "createdAt" | "updatedAt" } = {}) {
  return handle(async (req: NextRequest) => {
    const g = await guardAdmin(req);
    if (g.res) return g.res;
    const { data, res } = await parseBody(req, schema);
    if (res) return res;
    const bad = await opts.validate?.(data);
    if (bad) return bad;
    const doc = await insertOne<WithStringId>(name, { ...data, [opts.stamp ?? "createdAt"]: now() } as Omit<WithStringId, "_id">);
    return ok(doc, 201);
  });
}

/** Admin-only update + delete routes for one document. */
export function itemRoutes<D extends object>(
  name: string,
  schema: ZodType<D>,
  opts: { validate?: Hook<D>; afterUpdate?: (before: WithStringId, data: D) => Promise<void>; beforeDelete?: (doc: WithStringId) => Promise<Response | void> } = {},
) {
  const PUT = handle(async (req: NextRequest, { params }: Ctx) => {
    const g = await guardAdmin(req);
    if (g.res) return g.res;
    const { id } = await params;
    const before = await findOne<WithStringId>(name, { _id: id });
    if (!before) return fail(404, "Not found.");
    const { data, res } = await parseBody(req, schema);
    if (res) return res;
    const bad = await opts.validate?.(data, id);
    if (bad) return bad;
    const doc = await updateOne<WithStringId>(name, id, { ...data, updatedAt: now() } as Partial<WithStringId>);
    await opts.afterUpdate?.(before, data);
    return ok(doc);
  });
  const DELETE = handle(async (req: NextRequest, { params }: Ctx) => {
    const g = await guardAdmin(req);
    if (g.res) return g.res;
    const { id } = await params;
    const doc = await findOne<WithStringId>(name, { _id: id });
    if (!doc) return fail(404, "Not found.");
    const bad = await opts.beforeDelete?.(doc);
    if (bad) return bad;
    await deleteOne(name, id);
    return ok({ ok: true });
  });
  return { PUT, DELETE };
}
