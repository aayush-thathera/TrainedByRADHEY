import type { NextRequest } from "next/server";
import { fail, guardUser, handle, ok, parseBody } from "@/lib/api";
import { findOne } from "@/lib/db";
import { markPaid, verifyPaymentSignature } from "@/lib/razorpay";
import type { Payment } from "@/lib/types";
import { verifySchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const g = await guardUser(req);
  if (g.res) return g.res;
  const { data, res } = await parseBody(req, verifySchema);
  if (res) return res;
  const payment = await findOne<Payment>("payments", { razorpayOrderId: data.razorpay_order_id });
  if (!payment || payment.userId !== g.user._id) return fail(404, "Payment not found.");
  if (!verifyPaymentSignature(data.razorpay_order_id, data.razorpay_payment_id, data.razorpay_signature))
    return fail(400, "Payment signature could not be verified. No membership was created.");
  const result = await markPaid(data.razorpay_order_id, data.razorpay_payment_id);
  return ok({ status: "paid", created: result.created });
});
