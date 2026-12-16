import { fail } from "@/lib/api";
import { createRoute } from "@/lib/crud";
import { testimonialSchema } from "@/lib/validators";

export const POST = createRoute("testimonials", testimonialSchema, {
  validate: async (d) => {
    if (d.published && !d.consent) return fail(422, "Written consent from the member is required before publishing.", { consent: "Consent required to publish" });
  },
});
