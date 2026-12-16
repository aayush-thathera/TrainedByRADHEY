import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { ZodType } from "zod";
import { getCurrentUser } from "./auth";
import { rateLimit } from "./rate-limit";
import type { PublicUser } from "./types";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(status: number, message: string, fields?: Record<string, string>) {
  return NextResponse.json({ error: message, fields }, { status });
}

export function zodFields(issues: { path: PropertyKey[]; message: string }[]) {
  const fields: Record<string, string> = {};
  for (const i of issues) {
    const key = i.path.map(String).join(".") || "_form";
    if (!fields[key]) fields[key] = i.message;
  }
  return fields;
}

type Parsed<T> = { data: T; res?: undefined } | { data?: undefined; res: NextResponse };

export async function parseBody<T>(req: NextRequest | Request, schema: ZodType<T>): Promise<Parsed<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { res: fail(400, "Invalid request body.") };
  }
  const r = schema.safeParse(body);
  if (!r.success) return { res: fail(422, "Please check the highlighted fields.", zodFields(r.error.issues)) };
  return { data: r.data };
}

/** Basic CSRF defence for cookie-authenticated mutations: the Origin must match the Host. */
export function sameOrigin(req: NextRequest | Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin navigations / server-to-server (e.g. webhooks use their own signature)
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(req: NextRequest | Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "local").trim();
}

type Guarded = { user: PublicUser; res?: undefined } | { user?: undefined; res: NextResponse };

export async function guardUser(req: NextRequest | Request): Promise<Guarded> {
  if (!sameOrigin(req)) return { res: fail(403, "Cross-origin request blocked.") };
  const user = await getCurrentUser();
  if (!user) return { res: fail(401, "Please log in to continue.") };
  return { user };
}

export async function guardAdmin(req: NextRequest | Request): Promise<Guarded> {
  const g = await guardUser(req);
  if (g.res) return g;
  if (g.user.role !== "admin") return { res: fail(403, "Administrator access required.") };
  return g;
}

export function guardPublic(req: NextRequest | Request, bucket: string, limit = 8, windowMs = 10 * 60 * 1000) {
  if (!sameOrigin(req)) return fail(403, "Cross-origin request blocked.");
  if (!rateLimit(`${bucket}:${clientIp(req)}`, limit, windowMs))
    return fail(429, "Too many requests. Please wait a few minutes and try again, or message us on WhatsApp.");
  return null;
}

export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      console.error("[api]", err);
      const msg =
        err instanceof Error && /ECONNREFUSED|Server selection timed out|MongoServerSelectionError/i.test(err.message)
          ? "Our booking system is temporarily unavailable. Please message us on WhatsApp."
          : "Something went wrong on our side. Please try again.";
      return fail(500, msg);
    }
  };
}
