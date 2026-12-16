import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { col } from "@/lib/db";
import { markPaid, verifyWebhookSignature } from "@/lib/razorpay";
import type { Payment } from "@/lib/types";

/** Razorpay webhook (configure in the Razorpay dashboard: events payment.captured, order.paid, payment.failed). */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) return fail(400, "Invalid signature");
  try {
    const evt = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string } } } };
    const p = evt.payload?.payment?.entity;
    if (p?.order_id) {
      if (evt.event === "payment.captured" || evt.event === "order.paid") await markPaid(p.order_id, p.id);
      else if (evt.event === "payment.failed") {
        const payments = await col<Payment>("payments");
        await payments.updateOne({ razorpayOrderId: p.order_id, status: "created" }, { $set: { status: "failed", razorpayPaymentId: p.id } });
      }
    }
    return ok({ received: true });
  } catch (err) {
    console.error("[webhook]", err);
    return fail(500, "Webhook processing failed");
  }
}
