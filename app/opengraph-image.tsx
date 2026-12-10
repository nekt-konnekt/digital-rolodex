import { ImageResponse } from "next/og";

export const alt = "Introdex — Good connections deserve to be remembered.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px", backgroundColor: "#14305a", color: "#ffffff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div style={{ width: "88px", height: "88px", borderRadius: "24px", backgroundColor: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#14305a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 2v2"/><path d="M17.915 22a6 6 0 0 0-12 0"/><path d="M8 2v2"/><circle cx="12" cy="12" r="4"/><rect x="3" y="4" width="18" height="18" rx="2"/></svg>
          </div>
          <div style={{ fontSize: "64px", fontWeight: 800, letterSpacing: "-2px" }}>Introdex</div>
        </div>
        <div style={{ marginTop: "48px", fontSize: "68px", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-2px", maxWidth: "980px" }}>Good connections deserve to be remembered.</div>
        <div style={{ marginTop: "24px", fontSize: "32px", lineHeight: 1.35, color: "#c9d6ea", maxWidth: "900px" }}>Capture business cards, organise professional connections and share your digital identity.</div>
        <div style={{ marginTop: "36px", display: "flex" }}><div style={{ backgroundColor: "#ffffff", color: "#14305a", fontSize: "30px", fontWeight: 800, padding: "18px 34px", borderRadius: "999px" }}>Create your free account</div></div>
      </div>
    ),
    { ...size }
  );
}
