import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#13263d" }}>
        <svg width="140" height="140" viewBox="0 0 32 32">
          <rect x="1.5" y="1.5" width="29" height="29" rx="9.5" fill="#ffd27a" />
          <path d="M10 9h5M10 23h5M12.5 9v14" fill="none" stroke="#13263d" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M19.5 20h4" stroke="#13263d" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      </div>
    ),
    size,
  );
}
