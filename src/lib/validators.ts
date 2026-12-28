/** Zod schemas shared by client forms and API routes. */
import { z } from "zod";

const ATHLETE_KINDS = ["physique", "overhead", "sprint", "hybrid", "jump", "deadlift", "yoga", "marathon"] as const;
const STATUSES = ["new", "contacted", "scheduled", "completed", "cancelled"] as const;

export const phoneField = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{8,16}$/, "Enter a valid phone number (with country code if outside India)");
const emailField = z.string().trim().toLowerCase().email("Enter a valid email address").max(120);
const text = (max: number) => z.string().trim().max(max);
const dateField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date");

function notInPast(d: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${d}T23:59:59`).getTime() >= today.getTime() - 86_400_000;
}

export const guardianSchema = z.object({
  name: z.string().trim().min(2, "Parent/guardian name is required").max(80),
  relationship: z.string().trim().min(2, "Relationship is required").max(40),
  phone: phoneField,
  email: z.union([emailField, z.literal("")]).default(""),
  consent: z.literal(true, { message: "Parent/guardian consent is required" }),
});

export const bookingSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name").max(80),
    age: z.number({ message: "Enter your age" }).int("Enter a whole number").min(10, "Our programs start at age 10").max(100, "Enter a valid age"),
    email: emailField,
    phone: phoneField,
    programSlug: z.string().trim().min(1, "Choose a program").max(80),
    planName: text(80).default(""),
    goals: z.string().trim().min(3, "Tell us a little about your goals").max(600),
    preferredDate: dateField.refine(notInPast, "Choose today or a future date"),
    message: text(1500).default(""),
    guardian: guardianSchema.nullable().default(null),
    privacy: z.literal(true, { message: "Please accept the privacy notice to continue" }),
    website: z.string().max(0).optional(), // honeypot
  })
  .superRefine((v, ctx) => {
    if (v.age < 18) {
      if (!v.guardian) ctx.addIssue({ code: "custom", path: ["guardian", "name"], message: "Parent/guardian details are required for under-18s" });
      if (v.programSlug !== "youth-fitness" && v.programSlug !== "not-sure")
        ctx.addIssue({ code: "custom", path: ["programSlug"], message: "Members under 18 join the Youth Athletic Development program" });
    }
  });
export type BookingInput = z.infer<typeof bookingSchema>;

export const youthEnquirySchema = z.object({
  parentName: z.string().trim().min(2, "Your name is required").max(80),
  relationship: z.string().trim().min(2, "Relationship to the athlete is required").max(40),
  parentPhone: phoneField,
  parentEmail: emailField,
  childName: z.string().trim().min(2, "Athlete's name is required").max(80),
  childAge: z.number({ message: "Enter the athlete's age" }).int().min(10, "The youth pathway is for ages 10–18").max(18, "The youth pathway is for ages 10–18"),
  activities: text(300).default(""),
  experience: z.enum(["none", "some", "regular"], { message: "Choose an experience level" }),
  health: text(1000).default(""),
  goals: z.array(z.string().max(60)).min(1, "Choose at least one goal").max(8),
  contactTime: text(60).default(""),
  message: text(1500).default(""),
  consents: z.object({
    guardian: z.literal(true, { message: "Please confirm you are the parent or legal guardian" }),
    assessment: z.literal(true, { message: "Consent for the supervised assessment is required" }),
    healthcare: z.literal(true, { message: "Please acknowledge the healthcare guidance policy" }),
  }),
  website: z.string().max(0).optional(),
});
export type YouthEnquiryInput = z.infer<typeof youthEnquirySchema>;

export const passwordField = z.string().min(8, "Use at least 8 characters").max(128);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: emailField,
  phone: phoneField,
  password: passwordField,
});
export const loginSchema = z.object({ email: emailField, password: z.string().min(1, "Enter your password").max(128) });

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: phoneField,
  age: z.number().int().min(10).max(100).nullable(),
  goals: text(600).default(""),
});
export const passwordChangeSchema = z.object({ current: z.string().min(1, "Enter your current password"), next: passwordField });

const optNum = (min: number, max: number) => z.number().min(min).max(max).nullable().default(null);
export const progressSchema = z
  .object({
    date: dateField,
    weightKg: optNum(20, 400),
    bodyFatPct: optNum(2, 70),
    waistCm: optNum(30, 250),
    notes: text(500).default(""),
  })
  .refine((v) => v.weightKg !== null || v.bodyFatPct !== null || v.waistCm !== null || v.notes.length > 0, {
    message: "Add at least one measurement or a note",
    path: ["weightKg"],
  });

export const sessionSchema = z.object({
  date: dateField,
  title: z.string().trim().min(2, "Add a title").max(100),
  durationMin: z.number().int().min(0).max(600).default(60),
  notes: text(1000).default(""),
});

/* ───────────────────────────── Admin ───────────────────────────── */

const titled = z.object({ title: text(120), text: text(600) });
const qa = z.object({ q: text(240), a: text(1500) });
const weekDay = z.object({ day: text(20), focus: text(100), detail: text(400) });
const strList = (max = 40, len = 300) => z.array(text(len)).max(max).default([]);

export const programSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  category: z.enum(["youth", "adult"]),
  name: z.string().trim().min(2).max(80),
  athlete: z.enum(ATHLETE_KINDS),
  tagline: text(120),
  headline: text(160),
  summary: text(500),
  intro: strList(10, 1500),
  level: text(80),
  frequency: text(80),
  sessionLength: text(80),
  ageRange: text(40),
  whoFor: strList(),
  benefits: z.array(titled).max(20).default([]),
  methodology: z.array(titled).max(20).default([]),
  focus: z.object({ title: text(120), intro: text(600), items: z.array(titled).max(30).default([]) }),
  weekly: z.array(weekDay).max(14).default([]),
  equipment: strList(),
  trainerSupport: strList(),
  nutrition: z.object({ enabled: z.boolean(), intro: text(800), points: strList() }),
  progress: z.array(z.object({ phase: text(60), title: text(120), text: text(600) })).max(10).default([]),
  safety: strList(),
  faqs: z.array(qa).max(30).default([]),
  whatsappMessage: z.string().trim().min(5).max(400),
  heroImage: text(500).default(""),
  seoTitle: text(120).default(""),
  seoDescription: text(300).default(""),
  order: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(true),
});

const price = z.number().int().min(0).max(10_000_000).nullable();
export const planSchema = z.object({
  programSlug: z.string().trim().min(1),
  name: z.string().trim().min(2).max(80),
  tagline: text(160),
  featured: z.boolean().default(false),
  format: text(120),
  sessionsPerWeek: z.number().int().min(0).max(14),
  sessionLength: text(40),
  coachingSupport: text(200),
  progressTracking: text(200),
  includes: strList(),
  benefits: strList(),
  prices: z.object({ m1: price, m3: price, m6: price, m12: price }),
  order: z.number().int().min(0).max(99).default(0),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  program: text(80),
  quote: z.string().trim().min(10).max(1200),
  image: text(500).default(""),
  consent: z.boolean(),
  published: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(0),
});

export const transformationSchema = z.object({
  title: z.string().trim().min(2).max(120),
  program: text(80),
  beforeImage: z.string().trim().min(1, "Upload a before image").max(500),
  afterImage: z.string().trim().min(1, "Upload an after image").max(500),
  duration: text(60),
  story: text(1200),
  consent: z.boolean(),
  published: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(0),
});

export const trainerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: text(80),
  photo: text(500).default(""),
  bio: text(2000),
  experience: text(200),
  philosophy: text(1000),
  qualifications: strList(),
  certifications: strList(),
  achievements: strList(),
  specialties: strList(),
});

export const settingsSchema = z.object({
  brandName: z.string().trim().min(2).max(40),
  brandTagline: text(80),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^(\d{10,15})?$/, "Digits only, including country code (e.g. 919876543210)")
    .default(""),
  announcement: z.object({ enabled: z.boolean(), text: text(200), linkLabel: text(40), linkHref: text(200) }),
  hero: z.object({ eyebrow: text(60), line1: text(40), line2: text(40), support: text(160), description: text(400) }),
  contact: z.object({ email: z.union([emailField, z.literal("")]), phone: text(40), address: text(240), city: text(80), hours: text(160) }),
  socials: z.object({ instagram: text(200), youtube: text(200), facebook: text(200), x: text(200) }),
  stats: z.array(z.object({ value: z.number().min(0).max(1_000_000), suffix: text(6), label: text(60) })).max(6),
  faqs: z.array(qa).max(30),
  seo: z.object({ title: text(120), description: text(300) }),
});

export const requestUpdateSchema = z.object({ status: z.enum(STATUSES).optional(), notes: text(2000).optional() });

export const customerCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailField,
  phone: phoneField,
  password: passwordField,
});

export const membershipCreateSchema = z.object({
  planId: z.string().min(1, "Choose a plan"),
  months: z.union([z.literal(1), z.literal(3), z.literal(6), z.literal(12)]),
  startDate: dateField,
  payment: z
    .object({
      amount: z.number().min(0).max(10_000_000),
      method: z.enum(["cash", "upi", "bank", "card", "other"]),
      note: text(200).default(""),
    })
    .nullable()
    .default(null),
});
export const membershipUpdateSchema = z.object({ status: z.enum(["active", "paused", "cancelled"]).optional(), endDate: dateField.optional() });

export const scheduleSchema = z.object({ days: z.array(weekDay).max(14) });

export const orderSchema = z.object({ planId: z.string().min(1), months: z.union([z.literal(1), z.literal(3), z.literal(6), z.literal(12)]) });
export const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});
