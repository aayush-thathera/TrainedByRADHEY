/**
 * Default site content. Copied to the database on first run; editable in Admin › Settings / Trainer.
 * Brand copy below makes no factual claims about clients, results or credentials.
 */
import { BRAND, WA_MESSAGES } from "@/config/site";
import type { SiteSettings, TitledText, Trainer } from "@/lib/types";

export const SETTINGS_SEED: Omit<SiteSettings, "updatedAt"> = {
  _id: "site",
  brandName: BRAND.name,
  brandTagline: BRAND.tagline,
  whatsappNumber: "",
  announcement: {
    enabled: true,
    text: "Now enrolling — Youth & Adult programs, including HYROX race preparation.",
    linkLabel: "Book a consultation",
    linkHref: "/book",
  },
  hero: {
    eyebrow: "Elite performance coaching",
    line1: "Unleash your",
    line2: "inner athlete.",
    support: "Build strength. Transform your body. Dominate your limits.",
    description:
      "Professional fitness coaching, personalised transformation programs, strength development, and elite athletic training designed to help you achieve your goals.",
  },
  contact: { email: "", phone: "", address: "", city: "", hours: "" },
  socials: { instagram: "", youtube: "", facebook: "", x: "" },
  // Empty by default: add only verified achievements (e.g. members coached) in Admin › Settings.
  stats: [],
  faqs: [
    { q: "How do I get started?", a: "Book a consultation using the form or message us on WhatsApp. We'll discuss your goals, training history and any health considerations, then recommend the right program and plan." },
    { q: "Do I need any experience?", a: "No. Every program begins with an assessment and technique coaching at your current level." },
    { q: "Which program is right for me?", a: "If you're unsure, choose 'Not sure yet' when booking. Your coach will recommend a program after your consultation." },
    { q: "Do you train under-18s?", a: "Yes — our Youth Athletic Development pathway is for ages 10–18, with parent/guardian consent and qualified supervision." },
    { q: "Is nutrition guidance included?", a: "Most programs include general nutrition guidance. It is educational and not medical advice — please consult a doctor or registered dietitian for medical dietary needs." },
    { q: "How do I pay?", a: "Where online payment is enabled you can pay securely through Razorpay from your account. You can also enquire on WhatsApp for other payment options." },
    { q: "Can I pause or change my plan?", a: "Plan changes, pauses and policies are explained during your consultation. Ask us on WhatsApp for details." },
  ],
  seo: {
    title: `${BRAND.name} — Premium Fitness Coaching & Athletic Performance`,
    description:
      "Premium fitness coaching: weight loss, weight gain, muscle building, weightlifting, strength, HYROX, personal training and youth athletic development.",
  },
};

export const TRAINER_SEED: Omit<Trainer, "updatedAt"> = {
  _id: "trainer",
  name: "[Head Coach Name]",
  role: "Founder & Head Coach",
  photo: "",
  bio: "[Add a short introduction — who you are, who you coach and why. Edit in Admin › Trainer.]",
  experience: "[Years of coaching experience]",
  philosophy:
    "Train with purpose. Progress with patience. Measure what matters — and never trade long-term health for short-term results.",
  qualifications: ["[Qualification — add in Admin › Trainer]"],
  certifications: ["[Certification — add in Admin › Trainer]"],
  achievements: ["[Achievement — add only verified achievements]"],
  specialties: ["Strength & conditioning", "Body transformation", "HYROX preparation", "Youth athletic development"],
};

/** Brand content (code-level). Edit freely. */
export const BRAND_PILLARS: TitledText[] = [
  { title: "Strength", text: "The foundation of every goal." },
  { title: "Discipline", text: "Show up when motivation doesn't." },
  { title: "Performance", text: "Measured, not guessed." },
  { title: "Transformation", text: "Earned one session at a time." },
  { title: "Confidence", text: "Built under the bar and carried everywhere." },
  { title: "Consistency", text: "The unglamorous secret behind every result." },
];

export const WHY_US: TitledText[] = [
  { title: "Assessment before programming", text: "We learn your goals, history and movement before writing a single session." },
  { title: "Programs, not random workouts", text: "Structured, progressive blocks with a clear purpose for every week." },
  { title: "Technique first", text: "Coached movement quality that keeps you training for the long run." },
  { title: "Progress you can measure", text: "Benchmarks, measurements and reviews — tracked in your member dashboard." },
  { title: "Honest coaching", text: "No crash diets, no guaranteed numbers, no shortcuts. Just what works." },
  { title: "Direct coach access", text: "Questions between sessions? Message your coach on WhatsApp." },
];

export const METHOD_STEPS: { step: string; title: string; text: string }[] = [
  { step: "01", title: "Assess", text: "Consultation, health questionnaire, movement screen and baseline benchmarks." },
  { step: "02", title: "Plan", text: "A periodised program matched to your goal, level, schedule and recovery." },
  { step: "03", title: "Train", text: "Coached sessions with technique cues, intensity guidance and accountability." },
  { step: "04", title: "Measure & adapt", text: "Regular reviews of the data — and the program evolves with you." },
];

export const GENERAL_WA = WA_MESSAGES;
