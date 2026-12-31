import { BRAND, waMessage } from "@/config/site";
import { formatINR } from "@/lib/format";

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

export function planMessage(programName: string, planName: string, months: number, price?: number | null) {
  const program = /program$/i.test(programName) ? programName : `${programName} Program`;
  const duration = `${months} month${months > 1 ? "s" : ""}`;
  return waMessage(
    `I'd like to join the *${planName}* plan (${price ? `${duration}, ${formatINR(price)}` : duration}) of your *${program}* on the ${BRAND.name} website.`,
    price ? "Could you please tell me how to pay and get started?" : "Could you please share the fees and how I can get started?",
  );
}
