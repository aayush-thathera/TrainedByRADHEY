import type { NextRequest } from "next/server";
import { fail, guardAdmin, handle, ok, parseBody } from "@/lib/api";
import { findOne, insertOne, now, updateOne } from "@/lib/db";
import { createMembershipFor } from "@/lib/razorpay";
import type { Membership, Payment, PlanTier, Program, User } from "@/lib/types";
import { membershipCreateSchema } from "@/lib/validators";

/** Admin adds a membership manually (e.g. paid in person), optionally recording the payment. */
export const POST = handle(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const g = await guardAdmin(req);
  if (g.res) return g.res;
  const { id } = await params;
  const { data, res } = await parseBody(req, membershipCreateSchema);
  if (res) return res;
  const user = await findOne<User>("users", { _id: id });
  if (!user) return fail(404, "Customer not found.");
  const plan = await findOne<PlanTier>("plans", { _id: data.planId });
  if (!plan) return fail(422, "Plan not found.", { planId: "Choose a valid plan" });
  const program = await findOne<Program>("programs", { slug: plan.programSlug });
  if (!program) return fail(422, "Program not found.");

  let paymentId: string | null = null;
  if (data.payment) {
    const p = await insertOne<Payment>("payments", {
      userId: id,
      programSlug: program.slug,
      programName: program.name,
      planId: plan._id,
      planName: plan.name,
      months: data.months,
      amount: data.payment.amount,
      currency: "INR",
      status: "paid",
      method: data.payment.method,
      razorpayOrderId: null,
      razorpayPaymentId: null,
      note: data.payment.note,
      createdAt: now(),
      paidAt: now(),
    });
    paymentId = p._id;
  }
  const m = await createMembershipFor(
    { _id: paymentId ?? "", userId: id, programSlug: program.slug, programName: program.name, planId: plan._id, planName: plan.name, months: data.months },
    "manual",
    data.startDate,
  );
  if (!paymentId) await updateOne<Membership>("memberships", m._id, { paymentId: null });
  return ok(m, 201);
});
