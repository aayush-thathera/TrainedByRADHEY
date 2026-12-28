import { BRAND, waMessage } from "@/config/site";

/** WhatsApp deep links — https://wa.me/<number>?text=<encoded message>
 *  wa.me opens the WhatsApp app on mobile/desktop when installed, otherwise WhatsApp Web. */

export function isWhatsAppConfigured(number: string) {
  const digits = number.replace(/\D/g, "");
  return !/x/i.test(number) && digits.length >= 10 && digits.length <= 15;
}

export function waHref(number: string, message: string) {
  const clean = number.replace(/[^\dXx]/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function planMessage(programName: string, planName: string, months: number) {
  const program = /program$/i.test(programName) ? programName : `${programName} Program`;
  return waMessage(`I'd like to join the *${planName}* plan (${months} month${months > 1 ? "s" : ""}) of your *${program}* on ${BRAND.name}.`, ["My name", "I'd like to start on"], "Please share the fees and the next steps.");
}
