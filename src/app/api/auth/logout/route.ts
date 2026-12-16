import type { NextRequest } from "next/server";
import { fail, ok, sameOrigin } from "@/lib/api";
import { destroySession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return fail(403, "Cross-origin request blocked.");
  await destroySession();
  return ok({ ok: true });
}
