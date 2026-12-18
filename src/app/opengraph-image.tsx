import { ImageResponse } from "next/og";
import { BRAND } from "@/config/site";

export const alt = `${BRAND.name} — Premium fitness & athletic performance coaching`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "radial-gradient(circle at 78% 45%, #5a2200 0%, #080808 55%)", padding: 72, color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", gap: 8 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 12, height: 56, background: "#FF6B00", transform: "skewX(-18deg)" }} />
            ))}
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 6 }}>{BRAND.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 0.9, textTransform: "uppercase" }}>Unleash your</div>
          <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 0.9, textTransform: "uppercase", color: "#FF6B00" }}>inner athlete.</div>
        </div>
        <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#A5A5A5" }}>Strength · HYROX · Transformation · Youth athletic development</div>
      </div>
    ),
    size,
  );
}
