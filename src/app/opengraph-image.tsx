import { ImageResponse } from "next/og";

export const alt = "SpeedTyper — typing speed test";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const words = "the quick brown fox jumps over the lazy dog".split(" ");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#13263d", padding: "70px 80px", color: "#f3e6c4" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="76" height="76" viewBox="0 0 32 32">
            <rect x="1.5" y="1.5" width="29" height="29" rx="9.5" fill="#ffd27a" />
            <path d="M10 9h5M10 23h5M12.5 9v14" fill="none" stroke="#13263d" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M19.5 20h4" stroke="#13263d" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 700, letterSpacing: -2 }}>
            <span>Speed</span>
            <span style={{ color: "#ffd27a" }}>Typer</span>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px", marginTop: 90, fontSize: 52 }}>
          {words.map((w, i) => (
            <span key={i} style={{ color: i < 4 ? "#f3e6c4" : "#7c97bb" }}>
              {w}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: "auto", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, color: "#7c97bb" }}>wpm</span>
            <span style={{ fontSize: 96, color: "#ffd27a", lineHeight: 1 }}>128</span>
          </div>
          <span style={{ fontSize: 34, color: "#7c97bb" }}>speedtyper.uz</span>
        </div>
      </div>
    ),
    size,
  );
}
