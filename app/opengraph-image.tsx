import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "Rohan Untawale, AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", background: "linear-gradient(180deg, #2b2a6b, #c45a6a 70%, #0e1024)", color: "#fff4e6", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 3, textTransform: "uppercase" }}>{`${profile.role} · ${profile.base}`}</div>
        <div style={{ fontSize: 110, fontWeight: 800, letterSpacing: -4, marginTop: 12 }}>{profile.shortName}</div>
        <div style={{ marginTop: 20, fontSize: 32, lineHeight: 1.3, maxWidth: 980 }}>{profile.headline}</div>
      </div>
    ),
    size,
  );
}
