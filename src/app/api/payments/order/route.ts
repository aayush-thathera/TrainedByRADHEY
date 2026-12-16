import type { NextRequest } from "next/server";
import { fail, guardUser, handle, ok, parseBody } from "@/lib/api";
import { findOne, insertOne, now, updateOne } from "@/lib/db";
import { getProgram, razorpayEnabled } from "@/lib/data";
import { priceKey } from "@/lib/format";
import { createRazorpayOrder, razorpayConfig } from "@/lib/razorpay";
import type { Payment, PlanTier } from "@/lib/types";
import { orderSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  if (!razorpayEnabled()) return fail(503, "Online payments are not enabled yet. Please enquire on WhatsApp.");
  const { data, res } = await parseBody(req, orderSchema);
  if (res) return res;

  const plan = await findOne<PlanTier>("plans", { _id: data.planId });
  if (!plan) return fail(404, "Plan not found.");
  const program = await getProgram(plan.programSlug);
  if (!program) return fail(404, "Program not found.");
  if (program.category === "youth") return fail(422, "Youth memberships are arranged with a parent or guardian — please use the parent enquiry form.");
  const price = plan.prices[priceKey(data.months)];
  if (typeof price !== "number" || price <= 0) return fail(422, "This plan's price isn't set yet — please enquire on WhatsApp.");

  const payment = await insertOne<Payment>("payments", {
    userId: g.user._id,
    programSlug: program.slug,
    programName: program.name,
    planId: plan._id,
    planName: plan.name,
    months: data.months,
    amount: price,
    currency: "INR",
    status: "created",
    method: "razorpay",
    razorpayOrderId: null,
    razorpayPaymentId: null,
    note: "",
    createdAt: now(),
    paidAt: null,
  });
  const order = await createRazorpayOrder(Math.round(price * 100), payment._id.slice(0, 40), {
    paymentId: payment._id,
    userId: g.user._id,
    plan: `${program.name} — ${plan.name} (${data.months}m)`,
  });
  await updateOne<Payment>("payments", payment._id, { razorpayOrderId: order.id });

  return ok({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: razorpayConfig().keyId,
    description: `${program.name} · ${plan.name} · ${data.months} month${data.months > 1 ? "s" : ""}`,
    prefill: { name: g.user.name, email: g.user.email, contact: g.user.phone },
  });
});
