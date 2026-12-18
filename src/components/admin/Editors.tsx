"use client";

import { ATHLETES, ATHLETE_ORDER } from "@/config/athletes";
import type { PlanTier, Program, SiteSettings, Testimonial, Trainer, Transformation } from "@/lib/types";
import { planSchema, programSchema, settingsSchema, testimonialSchema, trainerSchema, transformationSchema } from "@/lib/validators";
import { EntityForm, type FieldDef, type SimpleField } from "./EntityForm";

const titled: SimpleField[] = [
  { kind: "text", name: "title", label: "Title" },
  { kind: "textarea", name: "text", label: "Text", rows: 2 },
];
const qa: SimpleField[] = [
  { kind: "text", name: "q", label: "Question" },
  { kind: "textarea", name: "a", label: "Answer", rows: 3 },
];

/* ───────────────────────────── Program ───────────────────────────── */

const PROGRAM_FIELDS: FieldDef[] = [
  { kind: "section", title: "Basics" },
  { kind: "text", name: "name", label: "Program name", half: true },
  { kind: "text", name: "slug", label: "URL slug", half: true, hint: "/programs/<slug> — lowercase, hyphens" },
  { kind: "select", name: "category", label: "Category", half: true, options: [{ value: "adult", label: "Adult (18+)" }, { value: "youth", label: "Youth (10–18)" }] },
  { kind: "select", name: "athlete", label: "3D athlete", half: true, options: ATHLETE_ORDER.map((a) => ({ value: a, label: `${ATHLETES[a].name} — ${ATHLETES[a].trait}` })) },
  { kind: "text", name: "tagline", label: "Tagline", half: true },
  { kind: "text", name: "headline", label: "Powerful headline", half: true },
  { kind: "textarea", name: "summary", label: "Short summary", rows: 2 },
  { kind: "image", name: "heroImage", label: "Hero image (optional)" },
  { kind: "text", name: "level", label: "Level", half: true },
  { kind: "text", name: "frequency", label: "Training frequency", half: true },
  { kind: "text", name: "sessionLength", label: "Session length", half: true },
  { kind: "text", name: "ageRange", label: "Age range", half: true },
  { kind: "number", name: "order", label: "Display order", half: true },
  { kind: "checkbox", name: "published", label: "Published (visible on the website)", half: true },
  { kind: "section", title: "Detail page content" },
  { kind: "list", name: "intro", label: "Introduction paragraphs" },
  { kind: "list", name: "whoFor", label: "Who this program is for" },
  { kind: "objects", name: "benefits", label: "Benefits", itemLabel: "Benefit", fields: titled },
  { kind: "objects", name: "methodology", label: "Training methodology", itemLabel: "Step", fields: titled },
  { kind: "text", name: "focus.title", label: "Focus section title", half: true },
  { kind: "textarea", name: "focus.intro", label: "Focus section intro", rows: 2, half: true },
  { kind: "objects", name: "focus.items", label: "Focus items (e.g. HYROX stations, lifts)", itemLabel: "Item", fields: titled },
  {
    kind: "objects",
    name: "weekly",
    label: "Weekly workout structure",
    itemLabel: "Day",
    fields: [
      { kind: "text", name: "day", label: "Day", half: true },
      { kind: "text", name: "focus", label: "Focus", half: true },
      { kind: "textarea", name: "detail", label: "Detail", rows: 2 },
    ],
  },
  { kind: "list", name: "equipment", label: "Equipment requirements" },
  { kind: "list", name: "trainerSupport", label: "Trainer support" },
  { kind: "checkbox", name: "nutrition.enabled", label: "Show nutrition guidance section" },
  { kind: "textarea", name: "nutrition.intro", label: "Nutrition disclaimer / intro", rows: 2 },
  { kind: "list", name: "nutrition.points", label: "Nutrition points" },
  {
    kind: "objects",
    name: "progress",
    label: "Expected progress indicators (no guarantees)",
    itemLabel: "Phase",
    fields: [
      { kind: "text", name: "phase", label: "Phase", half: true },
      { kind: "text", name: "title", label: "Title", half: true },
      { kind: "textarea", name: "text", label: "Text", rows: 2 },
    ],
  },
  { kind: "list", name: "safety", label: "Safety notes" },
  { kind: "objects", name: "faqs", label: "FAQs", itemLabel: "FAQ", fields: qa },
  { kind: "section", title: "WhatsApp & SEO" },
  { kind: "textarea", name: "whatsappMessage", label: "WhatsApp prefilled message", rows: 2 },
  { kind: "text", name: "seoTitle", label: "SEO title" },
  { kind: "textarea", name: "seoDescription", label: "Meta description", rows: 2 },
];

export const BLANK_PROGRAM: Omit<Program, "_id"> = {
  slug: "",
  category: "adult",
  name: "",
  athlete: "physique",
  tagline: "",
  headline: "",
  summary: "",
  intro: [""],
  level: "All levels",
  frequency: "",
  sessionLength: "60 minutes",
  ageRange: "18+",
  whoFor: [],
  benefits: [],
  methodology: [],
  focus: { title: "", intro: "", items: [] },
  weekly: [],
  equipment: [],
  trainerSupport: [],
  nutrition: { enabled: false, intro: "", points: [] },
  progress: [],
  safety: [],
  faqs: [],
  whatsappMessage: "Hello, I am interested in your program. Please share the details.",
  heroImage: "",
  seoTitle: "",
  seoDescription: "",
  order: 50,
  published: false,
};

export function ProgramEditor({ program }: { program: Program | null }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, updatedAt, ...initial } = program ?? { ...BLANK_PROGRAM, _id: "", updatedAt: "" };
  return (
    <EntityForm
      fields={PROGRAM_FIELDS}
      initial={initial as Record<string, unknown>}
      schema={programSchema}
      endpoint={program ? `/api/admin/programs/${program._id}` : "/api/admin/programs"}
      method={program ? "PUT" : "POST"}
      submitLabel={program ? "Save program" : "Create program"}
      deleteEndpoint={program ? `/api/admin/programs/${program._id}` : undefined}
      deleteConfirm="Delete this program AND all of its pricing plans? This cannot be undone."
      afterDelete="/admin/programs"
      afterCreate={(d) => `/admin/programs/${d._id}`}
    />
  );
}

/* ───────────────────────────── Plan ───────────────────────────── */

export function PlanEditor({ plan, programs, programSlug }: { plan: PlanTier | null; programs: { slug: string; name: string }[]; programSlug: string }) {
  const fields: FieldDef[] = [
    { kind: "text", name: "name", label: "Plan name", half: true },
    { kind: "select", name: "programSlug", label: "Program", half: true, options: programs.map((p) => ({ value: p.slug, label: p.name })) },
    { kind: "text", name: "tagline", label: "Tagline" },
    { kind: "section", title: "Pricing (INR)", description: "Leave empty to show ₹XXXX and route customers to WhatsApp." },
    { kind: "number", name: "prices.m1", label: "1 month", nullable: true, half: true },
    { kind: "number", name: "prices.m3", label: "3 months", nullable: true, half: true },
    { kind: "number", name: "prices.m6", label: "6 months", nullable: true, half: true },
    { kind: "number", name: "prices.m12", label: "12 months", nullable: true, half: true },
    { kind: "section", title: "Details" },
    { kind: "number", name: "sessionsPerWeek", label: "Sessions per week", half: true },
    { kind: "text", name: "sessionLength", label: "Session length", half: true },
    { kind: "text", name: "format", label: "Training format", half: true },
    { kind: "text", name: "coachingSupport", label: "Coaching support", half: true },
    { kind: "text", name: "progressTracking", label: "Progress tracking", half: true },
    { kind: "number", name: "order", label: "Order (0 = first)", half: true },
    { kind: "checkbox", name: "featured", label: "Highlight as recommended" },
    { kind: "list", name: "includes", label: "Included services", placeholder: "Use “Everything in <previous plan>” to inherit" },
    { kind: "list", name: "benefits", label: "Plan benefits" },
  ];
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, ...initial } = plan ?? {
    _id: "",
    programSlug,
    name: "",
    tagline: "",
    featured: false,
    format: "",
    sessionsPerWeek: 3,
    sessionLength: "60 min",
    coachingSupport: "",
    progressTracking: "",
    includes: [],
    benefits: [],
    prices: { m1: null, m3: null, m6: null, m12: null },
    order: 9,
  };
  return (
    <EntityForm
      fields={fields}
      initial={initial as unknown as Record<string, unknown>}
      schema={planSchema}
      endpoint={plan ? `/api/admin/plans/${plan._id}` : "/api/admin/plans"}
      method={plan ? "PUT" : "POST"}
      submitLabel={plan ? "Save plan" : "Add plan"}
      deleteEndpoint={plan ? `/api/admin/plans/${plan._id}` : undefined}
      afterCreate={() => `/admin/pricing?program=${programSlug}`}
    />
  );
}

/* ───────────────────────────── Trainer ───────────────────────────── */

export function TrainerEditor({ trainer }: { trainer: Trainer }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, updatedAt, ...initial } = trainer;
  return (
    <EntityForm
      fields={[
        { kind: "image", name: "photo", label: "Photo" },
        { kind: "text", name: "name", label: "Name", half: true },
        { kind: "text", name: "role", label: "Role / title", half: true },
        { kind: "textarea", name: "bio", label: "Bio", rows: 4 },
        { kind: "text", name: "experience", label: "Experience", hint: "e.g. “8 years coaching strength & conditioning”" },
        { kind: "textarea", name: "philosophy", label: "Training philosophy", rows: 3 },
        { kind: "section", title: "Credentials", description: "Only list real, verifiable qualifications, certifications and achievements." },
        { kind: "list", name: "qualifications", label: "Qualifications" },
        { kind: "list", name: "certifications", label: "Certifications" },
        { kind: "list", name: "achievements", label: "Achievements" },
        { kind: "list", name: "specialties", label: "Specialties" },
      ]}
      initial={initial as Record<string, unknown>}
      schema={trainerSchema}
      endpoint="/api/admin/trainer"
      method="PUT"
    />
  );
}

/* ───────────────────────────── Settings ───────────────────────────── */

export function SettingsEditor({ settings }: { settings: SiteSettings }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, updatedAt, ...initial } = settings;
  return (
    <EntityForm
      fields={[
        { kind: "section", title: "WhatsApp", description: "Every enquiry button on the website opens a chat with this number." },
        { kind: "text", name: "whatsappNumber", label: "WhatsApp number", hint: "Digits only incl. country code, e.g. 919876543210. Leave empty to use NEXT_PUBLIC_WHATSAPP_NUMBER." },
        { kind: "section", title: "Brand" },
        { kind: "text", name: "brandName", label: "Brand name", half: true },
        { kind: "text", name: "brandTagline", label: "Brand tagline", half: true },
        { kind: "section", title: "Announcement bar" },
        { kind: "checkbox", name: "announcement.enabled", label: "Show announcement bar" },
        { kind: "text", name: "announcement.text", label: "Text" },
        { kind: "text", name: "announcement.linkLabel", label: "Link label", half: true },
        { kind: "text", name: "announcement.linkHref", label: "Link URL", half: true },
        { kind: "section", title: "Hero" },
        { kind: "text", name: "hero.eyebrow", label: "Eyebrow", half: true },
        { kind: "text", name: "hero.support", label: "Supporting line", half: true },
        { kind: "text", name: "hero.line1", label: "Headline line 1", half: true },
        { kind: "text", name: "hero.line2", label: "Headline line 2 (orange)", half: true },
        { kind: "textarea", name: "hero.description", label: "Description", rows: 2 },
        { kind: "section", title: "Contact" },
        { kind: "email", name: "contact.email", label: "Email", half: true },
        { kind: "text", name: "contact.phone", label: "Phone", half: true },
        { kind: "text", name: "contact.address", label: "Address", half: true },
        { kind: "text", name: "contact.city", label: "City", half: true },
        { kind: "text", name: "contact.hours", label: "Opening hours" },
        { kind: "section", title: "Social links" },
        { kind: "url", name: "socials.instagram", label: "Instagram URL", half: true },
        { kind: "url", name: "socials.youtube", label: "YouTube URL", half: true },
        { kind: "url", name: "socials.facebook", label: "Facebook URL", half: true },
        { kind: "url", name: "socials.x", label: "X URL", half: true },
        { kind: "section", title: "Verified statistics", description: "Only add numbers you can verify. When empty, the site shows factual numbers about your programs instead." },
        {
          kind: "objects",
          name: "stats",
          label: "Statistics (max 6)",
          itemLabel: "Statistic",
          fields: [
            { kind: "number", name: "value", label: "Value", half: true },
            { kind: "text", name: "suffix", label: "Suffix (e.g. +)", half: true },
            { kind: "text", name: "label", label: "Label" },
          ],
        },
        { kind: "section", title: "Homepage FAQ" },
        { kind: "objects", name: "faqs", label: "FAQs", itemLabel: "FAQ", fields: qa },
        { kind: "section", title: "SEO" },
        { kind: "text", name: "seo.title", label: "Homepage title" },
        { kind: "textarea", name: "seo.description", label: "Homepage meta description", rows: 2 },
      ]}
      initial={initial as Record<string, unknown>}
      schema={settingsSchema}
      endpoint="/api/admin/settings"
      method="PUT"
      submitLabel="Save settings"
    />
  );
}

/* ───────────────────────── Testimonials & transformations ───────────────────────── */

export function TestimonialEditor({ item, programs }: { item: Testimonial | null; programs: string[] }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, createdAt, ...initial } = item ?? { _id: "", createdAt: "", name: "", program: programs[0] ?? "", quote: "", image: "", consent: false, published: false, order: 0 };
  return (
    <EntityForm
      fields={[
        { kind: "text", name: "name", label: "Member name (as they agreed to be shown)", half: true },
        { kind: "select", name: "program", label: "Program", half: true, options: [{ value: "", label: "—" }, ...programs.map((p) => ({ value: p, label: p }))] },
        { kind: "textarea", name: "quote", label: "Testimonial (their own words)", rows: 4 },
        { kind: "image", name: "image", label: "Photo (optional)" },
        { kind: "number", name: "order", label: "Order", half: true },
        { kind: "checkbox", name: "consent", label: "I have the member's written consent to publish this" },
        { kind: "checkbox", name: "published", label: "Published" },
      ]}
      initial={initial as Record<string, unknown>}
      schema={testimonialSchema}
      endpoint={item ? `/api/admin/testimonials/${item._id}` : "/api/admin/testimonials"}
      method={item ? "PUT" : "POST"}
      submitLabel={item ? "Save" : "Add testimonial"}
      deleteEndpoint={item ? `/api/admin/testimonials/${item._id}` : undefined}
      afterDelete="/admin/testimonials"
      afterCreate={() => "/admin/testimonials"}
    />
  );
}

export function TransformationEditor({ item, programs }: { item: Transformation | null; programs: string[] }) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { _id, createdAt, ...initial } = item ?? { _id: "", createdAt: "", title: "", program: programs[0] ?? "", beforeImage: "", afterImage: "", duration: "", story: "", consent: false, published: false, order: 0 };
  return (
    <EntityForm
      fields={[
        { kind: "text", name: "title", label: "Title (e.g. member first name)", half: true },
        { kind: "select", name: "program", label: "Program", half: true, options: [{ value: "", label: "—" }, ...programs.map((p) => ({ value: p, label: p }))] },
        { kind: "image", name: "beforeImage", label: "Before image", half: true },
        { kind: "image", name: "afterImage", label: "After image", half: true },
        { kind: "text", name: "duration", label: "Duration (e.g. 16 weeks)", half: true },
        { kind: "number", name: "order", label: "Order", half: true },
        { kind: "textarea", name: "story", label: "Short story", rows: 3 },
        { kind: "checkbox", name: "consent", label: "I have the member's written consent to publish these images" },
        { kind: "checkbox", name: "published", label: "Published" },
      ]}
      initial={initial as Record<string, unknown>}
      schema={transformationSchema}
      endpoint={item ? `/api/admin/transformations/${item._id}` : "/api/admin/transformations"}
      method={item ? "PUT" : "POST"}
      submitLabel={item ? "Save" : "Add transformation"}
      deleteEndpoint={item ? `/api/admin/transformations/${item._id}` : undefined}
      afterDelete="/admin/transformations"
      afterCreate={() => "/admin/transformations"}
    />
  );
}
