import { fail } from "@/lib/api";
import { createRoute } from "@/lib/crud";
import { findOne } from "@/lib/db";
import type { Program } from "@/lib/types";
import { planSchema } from "@/lib/validators";

export const POST = createRoute("plans", planSchema, {
  stamp: "updatedAt",
  validate: async (d) => {
    if (!(await findOne<Program>("programs", { slug: d.programSlug }))) return fail(422, "Unknown program.", { programSlug: "Choose a valid program" });
  },
});
