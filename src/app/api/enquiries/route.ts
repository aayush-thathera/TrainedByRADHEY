import type { NextRequest } from "next/server";
import { fail, guardPublic, handle, ok, parseBody } from "@/lib/api";
import { insertOne, now, shortRef } from "@/lib/db";
import type { Enquiry } from "@/lib/types";
import { youthEnquirySchema } from "@/lib/validators";

export const POST = handle(async (req: NextRequest) => {
  const blocked = guardPublic(req, "enquiry", 6);
  if (blocked) return blocked;
  const { data, res } = await parseBody(req, youthEnquirySchema);
  if (res) return res;
  if (data.website) return fail(400, "Submission rejected.");
  const enquiry = await insertOne<Enquiry>("enquiries", {
    ref: shortRef("YE"),
    type: "youth",
    parentName: data.parentName,
    relationship: data.relationship,
    parentPhone: data.parentPhone,
    parentEmail: data.parentEmail,
    childName: data.childName,
    childAge: data.childAge,
    activities: data.activities,
    experience: data.experience,
    health: data.health,
    goals: data.goals,
    contactTime: data.contactTime,
    message: data.message,
    consents: data.consents,
    status: "new",
    notes: "",
    createdAt: now(),
  });
  return ok({ ref: enquiry.ref }, 201);
});
