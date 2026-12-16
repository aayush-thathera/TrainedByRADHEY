import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok } from "@/lib/api";
import { saveImage } from "@/lib/uploads";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail(400, "No file received.");
  const r = await saveImage(file);
  if ("error" in r) return fail(422, r.error);
  return ok(r, 201);
});
