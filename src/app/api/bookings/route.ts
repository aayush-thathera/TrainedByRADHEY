import type { NextRequest } from "next/server";
import { fail, guardPublic, handle, ok, parseBody } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { insertOne, now, shortRef } from "@/lib/db";
import { getPlans, getProgram } from "@/lib/data";
import type { Booking } from "@/lib/types";
import { bookingSchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const blocked = guardPublic(req, "booking", 6);
  if (blocked) return blocked;
  const { data, res } = await parseBody(req, bookingSchema);
  if (res) return res;
  if (data.website) return fail(400, "Submission rejected.");

  let programName = "Not sure yet";
  let planName = "";
  if (data.programSlug !== "not-sure") {
    const program = await getProgram(data.programSlug);
    if (!program) return fail(422, "Please choose a valid program.", { programSlug: "Please choose a valid program" });
    if (data.age < 18 && program.category !== "youth")
      return fail(422, "Members under 18 join the Youth program.", { programSlug: "Members under 18 join the Youth Athletic Development program" });
    programName = program.name;
    if (data.planName) {
      const tiers = await getPlans(program.slug);
      planName = tiers.some((t) => t.name === data.planName) ? data.planName : "";
    }
  }

  const user = await getCurrentUser().catch(() => null);
  const booking = await insertOne<Booking>("bookings", {
    ref: shortRef("BF"),
    fullName: data.fullName,
    age: data.age,
    email: data.email,
    phone: data.phone,
    programSlug: data.programSlug,
    programName,
    planName,
    goals: data.goals,
    preferredDate: data.preferredDate,
    message: data.message,
    guardian: data.age < 18 ? data.guardian : null,
    userId: user?._id ?? null,
    status: "new",
    notes: "",
    createdAt: now(),
  });
  return ok({ ref: booking.ref }, 201);
});
