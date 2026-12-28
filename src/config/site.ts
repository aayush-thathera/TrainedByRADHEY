/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION — single source of truth for brand + contact defaults.
 *  Values here are defaults; most of them can be overridden from Admin › Settings.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/**
 * WhatsApp number used by EVERY enquiry / consultation button on the site.
 * Format: country code + number, digits only (e.g. "919876543210").
 * Change it here, or in Admin › Settings (the admin value wins when present).
 */
export const WHATSAPP_NUMBER = "918764217388";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const BRAND = {
  name: "TrainedByRADHEY",
  tagline: "Athletic Performance Coaching",
  shortName: "TrainedByRADHEY",
  locale: "en_IN",
  currency: "INR",
};

/** The coach every WhatsApp message is addressed to. */
export const COACH_NAME = "Radhey";

/**
 * WhatsApp message in one consistent shape: greeting, why the visitor is writing, a few lines
 * they can fill in before sending, and a closing question. *Stars* render as bold in WhatsApp.
 */
export function waMessage(intro: string, ask: string[], close: string) {
  return [`Hi ${COACH_NAME}! ${intro}`, ask.map((a) => `• ${a}: `).join("\n"), close].filter(Boolean).join("\n\n");
}

/** Message for a training program page. */
export function programMessage(program: string, ask: string[]) {
  return waMessage(`I saw the *${program}* program on your website ${BRAND.name} and I'd like to join.`, ["My name", ...ask], "Please share the plans, timings and fees.");
}

/** Default WhatsApp messages for non-program buttons. Program messages live on each program. */
export const WA_MESSAGES = {
  general: waMessage(`I found you through your website ${BRAND.name} and I'd like to book a fitness consultation.`, ["My name", "My goal", "Training experience", "Best time to call"], "When can we talk?"),
  youth: waMessage(`I'm a parent, and I'm interested in the *Youth Athletic Development* program (ages 10–18) on ${BRAND.name}.`, ["My name", "My child's age", "Sports or activities they do"], "Please share the details, timings and fees."),
  pricing: waMessage(`I was looking at the plans on ${BRAND.name} and I'd like help choosing the right one.`, ["My name", "My goal", "Days per week I can train"], "Which plan would you suggest, and what does it cost?"),
};
