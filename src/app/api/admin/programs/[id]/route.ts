import { fail } from "@/lib/api";
import { itemRoutes } from "@/lib/crud";
import { col, findOne } from "@/lib/db";
import type { PlanTier, Program } from "@/lib/types";
import { programSchema } from "@/lib/validators";

const routes = itemRoutes("programs", programSchema, {
  validate: async (d, id) => {
    const clash = await findOne<Program>("programs", { slug: d.slug });
    if (clash && clash._id !== id) return fail(409, "Another program already uses this slug.", { slug: "Slug already in use" });
  },
  // Keep plans attached when the slug changes.
  afterUpdate: async (before, d) => {
    const prev = (before as Program).slug;
    if (prev !== d.slug) await (await col<PlanTier>("plans")).updateMany({ programSlug: prev }, { $set: { programSlug: d.slug } });
  },
  beforeDelete: async (doc) => {
    await (await col<PlanTier>("plans")).deleteMany({ programSlug: (doc as Program).slug });
  },
});
export const PUT = routes.PUT;
export const DELETE = routes.DELETE;

