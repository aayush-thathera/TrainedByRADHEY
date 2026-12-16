import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { col, insertOne, now } from "./db";
import type { Membership, Payment } from "./types";

export function razorpayConfig() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
  };
}

export async function createRazorpayOrder(amountPaise: number, receipt: string, notes: Record<string, string>) {
  const { keyId, keySecret } = razorpayConfig();
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Razorpay order failed (${res.status}): ${body.slice(0, 200)}`);
  }
  return (await res.json()) as { id: string; amount: number; currency: string };
}

function safeEqualHex(a: string, b: string) {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const { keySecret } = razorpayConfig();
  if (!keySecret) return false;
  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

export function verifyWebhookSignature(rawBody: string, signature: string) {
  const { webhookSecret } = razorpayConfig();
  if (!webhookSecret || !signature) return false;
  const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}
export function addMonths(dateIso: string, months: number) {
  const d = new Date(`${dateIso}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return isoDate(d);
}

/**
 * Creates a membership for a payment. New memberships for the same program start when the
 * member's current one ends (renewals stack) — otherwise today.
 */
export async function createMembershipFor(payment: Pick<Payment, "_id" | "userId" | "programSlug" | "programName" | "planId" | "planName" | "months">, source: Membership["source"], startDate?: string) {
  const memberships = await col<Membership>("memberships");
  const today = isoDate(new Date());
  let start = startDate ?? today;
  if (!startDate) {
    const latest = await memberships.find({ userId: payment.userId, programSlug: payment.programSlug, status: "active" }).sort({ endDate: -1 }).limit(1).toArray();
    if (latest[0] && latest[0].endDate > today) start = latest[0].endDate;
  }
  return insertOne<Membership>("memberships", {
    userId: payment.userId,
    programSlug: payment.programSlug,
    programName: payment.programName,
    planId: payment.planId,
    planName: payment.planName,
    months: payment.months,
    startDate: start,
    endDate: addMonths(start, payment.months),
    status: "active",
    source,
    paymentId: payment._id,
    createdAt: now(),
  });
}

/** Idempotent: marks the payment paid exactly once and creates its membership. */
export async function markPaid(orderId: string, paymentId: string) {
  const payments = await col<Payment>("payments");
  const updated = await payments.findOneAndUpdate(
    { razorpayOrderId: orderId, status: { $ne: "paid" } },
    { $set: { status: "paid", razorpayPaymentId: paymentId, paidAt: now() } },
    { returnDocument: "after" },
  );
  if (updated) {
    await createMembershipFor(updated, "razorpay");
    return { payment: updated, created: true };
  }
  const existing = await payments.findOne({ razorpayOrderId: orderId });
  return { payment: existing, created: false };
}
