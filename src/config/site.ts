/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION — single source of truth for brand + contact defaults.
 *  Values here are defaults; most of them can be overridden from Admin › Settings.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/**
 * WhatsApp number used by EVERY enquiry / consultation button on the site.
 * Format: country code + number, digits only (e.g. "919876543210").
 * Set it via NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local, here, or in Admin › Settings
 * (the admin value wins when present).
 */
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917726950239";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const BRAND = {
  name: "TrainedByRADHEY",
  tagline: "Athletic Performance Coaching",
  shortName: "TrainedByRADHEY",
  locale: "en_IN",
  currency: "INR",
};

/** Default WhatsApp messages for non-program buttons. Program messages live on each program. */
export const WA_MESSAGES = {
  general: "Hello, I would like to book a fitness consultation.",
  youth: "Hello, I am a parent interested in your Youth Fitness Program. Please share the details.",
  pricing: "Hello, I would like to know more about your membership plans and pricing.",
};
