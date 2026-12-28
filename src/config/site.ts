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
 * WhatsApp message a visitor can send as it is: respectful greeting, why they are writing,
 * one clear question, thanks. *Stars* render as bold. No emoji: some WhatsApp desktop
 * versions break them in links.
 */
export function waMessage(why: string, question: string) {
  return `Namaste ${COACH_NAME} ji,\n\n${why}\n\n${question}\n\nThank you!`;
}

/** Message for a training program page. `goal` is the visitor's goal in one sentence. */
export function programMessage(program: string, goal: string) {
  return waMessage(`I saw your *${program}* program on the ${BRAND.name} website and I'd love to join. ${goal}`, "Could you please share the fees, timings and how I can get started?");
}

/** Default WhatsApp messages for non-program buttons. Program messages live on each program. */
export const WA_MESSAGES = {
  general: waMessage(`I visited your website *${BRAND.name}* and I'd like to start my fitness journey with you.`, "Could you please guide me on which program is right for me, along with the fees and timings?"),
  youth: waMessage(`I'm a parent and I saw your *Youth Athletic Development* program on the ${BRAND.name} website. I'd like my child to train with you.`, "Could you please share the details for their age group, the fees and timings?"),
  pricing: waMessage(`I was looking at the training plans on your website *${BRAND.name}* and I'd like to join.`, "Could you please suggest the best plan for me and share the fees?"),
};
