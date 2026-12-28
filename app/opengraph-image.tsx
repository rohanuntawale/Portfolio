import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = "Rohan Untawale, AI Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#101827", color: "#ece6d6", padding: 72, borderLeft: "18px solid #d93a2b" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 28, color: "#a3abba" }}>
          <div style={{ display: "flex" }}>{`${profile.role} · ${profile.base}`}</div>
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, fontStyle: "italic", color: "#ece6d6" }}>44</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 104, fontWeight: 700, fontStyle: "italic", textTransform: "uppercase" }}>{profile.shortName}</div>
          <div style={{ marginTop: 24, fontSize: 34, lineHeight: 1.3, maxWidth: 980 }}>{profile.headline}</div>
        </div>
        <div style={{ display: "flex", height: 12 }}>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} style={{ width: 36, height: 12, background: i % 2 ? "#ece6d6" : "#d93a2b" }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
