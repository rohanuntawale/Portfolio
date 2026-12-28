import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "Rohan Untawale, AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1a1816", color: "#ece6da", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 28, color: "#a39b8e" }}>
          <div style={{ width: 24, height: 24, background: "#f0532d" }} />
          {`${profile.role} · ${profile.base}`}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -3 }}>{profile.shortName}</div>
          <div style={{ marginTop: 24, fontSize: 34, lineHeight: 1.3, maxWidth: 980 }}>{profile.headline}</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 240, background: "#f0532d" }} />
      </div>
    ),
    size,
  );
}
