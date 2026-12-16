import { fail } from "@/lib/api";
import { itemRoutes } from "@/lib/crud";
import { findOne } from "@/lib/db";
import type { Program } from "@/lib/types";
import { planSchema } from "@/lib/validators";

const routes = itemRoutes("plans", planSchema, {
  validate: async (d) => {
    if (!(await findOne<Program>("programs", { slug: d.programSlug }))) return fail(422, "Unknown program.", { programSlug: "Choose a valid program" });
  },
});
export const PUT = routes.PUT;
export const DELETE = routes.DELETE;

