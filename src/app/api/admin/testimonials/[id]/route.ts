import { fail } from "@/lib/api";
import { itemRoutes } from "@/lib/crud";
import { testimonialSchema } from "@/lib/validators";

const routes = itemRoutes("testimonials", testimonialSchema, {
  validate: async (d) => {
    if (d.published && !d.consent) return fail(422, "Written consent from the member is required before publishing.", { consent: "Consent required to publish" });
  },
});
export const PUT = routes.PUT;
export const DELETE = routes.DELETE;

