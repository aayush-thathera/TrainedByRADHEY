import "server-only";
import { cache } from "react";
import bcrypt from "bcryptjs";
import { WHATSAPP_NUMBER } from "@/config/site";
import { PLAN_SEED } from "@/content/plans";
import { PROGRAM_SEED } from "@/content/programs";
import { SETTINGS_SEED, TRAINER_SEED } from "@/content/site";
import { athleteOf } from "@/config/athletes";
import { findMany, findOne, getDb, newId, now } from "./db";
import type { PlanTier, Program, SiteSettings, Testimonial, Trainer, Transformation, User } from "./types";

const g = globalThis as unknown as { __seed?: Promise<void> };

async function runSeed() {
  const db = await getDb();
  const meta = db.collection<{ _id: string; at: string; version: number }>("meta");
  const done = await meta.findOne({ _id: "seed" });
  if (!done) {
    const ts = now();
    const programs = db.collection<Program>("programs");
    for (const p of PROGRAM_SEED) {
      await programs.updateOne({ slug: p.slug }, { $setOnInsert: { ...p, _id: newId(), updatedAt: ts } }, { upsert: true });
    }
    const plans = db.collection<PlanTier>("plans");
    if ((await plans.countDocuments()) === 0) {
      await plans.insertMany(PLAN_SEED.map((p) => ({ ...p, _id: newId() })));
    }
    await db
      .collection<SiteSettings>("settings")
      .updateOne({ _id: "site" }, { $setOnInsert: { ...SETTINGS_SEED, updatedAt: ts } }, { upsert: true });
    await db
      .collection<Trainer>("trainer")
      .updateOne({ _id: "trainer" }, { $setOnInsert: { ...TRAINER_SEED, updatedAt: ts } }, { upsert: true });
    await meta.updateOne({ _id: "seed" }, { $set: { at: ts, version: 5 } }, { upsert: true });
  } else if ((done.version ?? 1) < 2) {
    // v2: BEASTFORGE → TrainedByRADHEY, animals → athletes (only replaces untouched defaults)
    const settings = db.collection<SiteSettings>("settings");
    await settings.updateOne({ _id: "site", brandName: "BEASTFORGE" }, { $set: { brandName: SETTINGS_SEED.brandName } });
    await settings.updateOne({ _id: "site", "hero.line2": "inner beast." }, { $set: { "hero.line2": SETTINGS_SEED.hero.line2 } });
    await settings.updateOne({ _id: "site", "seo.title": { $regex: "^BEASTFORGE" } }, { $set: { "seo.title": SETTINGS_SEED.seo.title } });
    const programs = db.collection<Program & { animal?: string }>("programs");
    for (const p of await programs.find({ athlete: { $exists: false } }).toArray()) {
      await programs.updateOne({ _id: p._id }, { $set: { athlete: athleteOf(p) }, $unset: { animal: "" } });
    }
    await meta.updateOne({ _id: "seed" }, { $set: { version: 2 } });
  }

  if (done && (done.version ?? 1) < 4) {
    // v3–4: Yoga + Marathon, and WhatsApp messages addressed to Radhey (admin-written messages are kept)
    const programs = db.collection<Program>("programs");
    const plans = db.collection<PlanTier>("plans");
    for (const p of PROGRAM_SEED) {
      await programs.updateOne({ slug: p.slug }, { $setOnInsert: { ...p, _id: newId(), updatedAt: now() } }, { upsert: true });
      await programs.updateOne({ slug: p.slug, whatsappMessage: { $regex: "^(Hello, |Hi Radhey!)" } }, { $set: { whatsappMessage: p.whatsappMessage } });
      if (!(await plans.countDocuments({ programSlug: p.slug }))) await plans.insertMany(PLAN_SEED.filter((t) => t.programSlug === p.slug).map((t) => ({ ...t, _id: newId() })));
    }
    await meta.updateOne({ _id: "seed" }, { $set: { version: 4 } });
  }

  if (done && (done.version ?? 1) < 5) {
    // v5: the owner's real prices replace the demo prices
    const plans = db.collection<PlanTier>("plans");
    for (const t of PLAN_SEED) await plans.updateOne({ programSlug: t.programSlug, order: t.order }, { $set: { prices: t.prices } });
    await meta.updateOne({ _id: "seed" }, { $set: { version: 5 } });
  }

  // Bootstrap the first admin from env (only when no admin exists yet).
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const users = db.collection<User>("users");
    const hasAdmin = await users.findOne({ role: "admin" });
    if (!hasAdmin) {
      const existing = await users.findOne({ email });
      const passwordHash = await bcrypt.hash(password, 12);
      if (existing) await users.updateOne({ _id: existing._id }, { $set: { role: "admin" } });
      else
        await users.insertOne({
          _id: newId(),
          email,
          passwordHash,
          name: "Administrator",
          phone: "",
          role: "admin",
          age: null,
          goals: "",
          createdAt: now(),
        });
      console.info(`[seed] Admin account ready for ${email}`);
    }
  }
}

export function ensureSeed() {
  if (!g.__seed) {
    g.__seed = runSeed().catch((err) => {
      g.__seed = undefined;
      throw err;
    });
  }
  return g.__seed;
}

function mergeSettings(doc: Partial<SiteSettings> | null): SiteSettings {
  const d = doc ?? {};
  return {
    ...SETTINGS_SEED,
    ...d,
    announcement: { ...SETTINGS_SEED.announcement, ...(d.announcement ?? {}) },
    hero: { ...SETTINGS_SEED.hero, ...(d.hero ?? {}) },
    contact: { ...SETTINGS_SEED.contact, ...(d.contact ?? {}) },
    socials: { ...SETTINGS_SEED.socials, ...(d.socials ?? {}) },
    stats: d.stats ?? SETTINGS_SEED.stats,
    faqs: d.faqs ?? SETTINGS_SEED.faqs,
    seo: { ...SETTINGS_SEED.seo, ...(d.seo ?? {}) },
    _id: "site",
  };
}

/**
 * Public pages must never go down because the database is unreachable:
 * read helpers fall back to the bundled seed content and log the failure.
 */
async function safe<T>(label: string, fn: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(`[data] ${label} failed — serving fallback content.`, (err as Error)?.message);
    return fallback();
  }
}

const seedPrograms = (): Program[] => PROGRAM_SEED.map((p) => ({ ...p, _id: p.slug }));
const seedPlans = (): PlanTier[] => PLAN_SEED.map((p) => ({ ...p, _id: `${p.programSlug}-${p.order}` }));

export const getSettings = cache(
  async (): Promise<SiteSettings> =>
    safe(
      "settings",
      async () => {
        await ensureSeed();
        return mergeSettings(await findOne<SiteSettings>("settings", { _id: "site" }));
      },
      () => mergeSettings(null),
    ),
);

/** Admin value wins; falls back to WHATSAPP_NUMBER in config/site.ts (.env). */
export function resolveWhatsApp(settings: SiteSettings) {
  return (settings.whatsappNumber || "").trim() || WHATSAPP_NUMBER;
}

export const getPrograms = cache(
  async (includeDrafts = false): Promise<Program[]> =>
    safe(
      "programs",
      async () => {
        await ensureSeed();
        return (await findMany<Program>("programs", includeDrafts ? {} : { published: true }, { sort: { order: 1 } })).map((p) => ({ ...p, athlete: athleteOf(p) }));
      },
      seedPrograms,
    ),
);

export const getProgram = cache(
  async (slug: string): Promise<Program | null> =>
    safe(
      "program",
      async () => {
        await ensureSeed();
        const p = await findOne<Program>("programs", { slug, published: true });
        return p ? { ...p, athlete: athleteOf(p) } : null;
      },
      () => seedPrograms().find((p) => p.slug === slug) ?? null,
    ),
);

export const getPlans = cache(
  async (programSlug?: string): Promise<PlanTier[]> =>
    safe(
      "plans",
      async () => {
        await ensureSeed();
        return findMany<PlanTier>("plans", programSlug ? { programSlug } : {}, { sort: { programSlug: 1, order: 1 } });
      },
      () => seedPlans().filter((p) => !programSlug || p.programSlug === programSlug),
    ),
);

export const getTrainer = cache(
  async (): Promise<Trainer> =>
    safe(
      "trainer",
      async () => {
        await ensureSeed();
        const t = await findOne<Trainer>("trainer", { _id: "trainer" });
        return { ...TRAINER_SEED, ...(t ?? {}), _id: "trainer" as const };
      },
      () => ({ ...TRAINER_SEED }),
    ),
);

export const getTestimonials = cache(
  async (): Promise<Testimonial[]> =>
    safe(
      "testimonials",
      async () => {
        await ensureSeed();
        return findMany<Testimonial>("testimonials", { published: true, consent: true }, { sort: { order: 1, createdAt: -1 } });
      },
      () => [],
    ),
);

export const getTransformations = cache(
  async (): Promise<Transformation[]> =>
    safe(
      "transformations",
      async () => {
        await ensureSeed();
        return findMany<Transformation>("transformations", { published: true, consent: true }, { sort: { order: 1, createdAt: -1 } });
      },
      () => [],
    ),
);

export function razorpayEnabled() {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}
