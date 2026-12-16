import { fail } from "@/lib/api";
import { createRoute } from "@/lib/crud";
import { transformationSchema } from "@/lib/validators";

export const POST = createRoute("transformations", transformationSchema, {
  validate: async (d) => {
    if (d.published && !d.consent) return fail(422, "Written consent from the member is required before publishing.", { consent: "Consent required to publish" });
  },
});
