import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Manrope } from "next/font/google";
import Script from "next/script";
import { BRAND, SITE_URL } from "@/config/site";
import "./globals.css";

const display = Big_Shoulders({ subsets: ["latin"], variable: "--font-display-face", display: "swap", adjustFontFallback: false });
const body = Manrope({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} — Premium Fitness & Athletic Performance`, template: `%s | ${BRAND.name}` },
  description:
    "Premium fitness coaching and athletic performance programs: weight loss, weight gain, muscle building, weightlifting, strength, HYROX, personal training and youth athletic development.",
  applicationName: BRAND.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-ink text-white">
        {/* Skip the intro preloader for visitors who already saw it this session (runs before paint). */}
        <Script id="bf-loaded" strategy="beforeInteractive">
          {`try{if(sessionStorage.getItem('bf_loaded')==='1')document.documentElement.dataset.loaded='1'}catch(e){}`}
        </Script>
        <noscript>
          <style>{`#bf-preloader{display:none}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
