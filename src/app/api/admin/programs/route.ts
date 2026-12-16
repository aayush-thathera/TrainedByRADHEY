import { fail } from "@/lib/api";
import { createRoute } from "@/lib/crud";
import { findOne } from "@/lib/db";
import type { Program } from "@/lib/types";
import { programSchema } from "@/lib/validators";

export const POST = createRoute("programs", programSchema, {
  stamp: "updatedAt",
  validate: async (d) => {
    if (await findOne<Program>("programs", { slug: d.slug })) return fail(409, "A program with this URL slug already exists.", { slug: "Slug already in use" });
  },
});
