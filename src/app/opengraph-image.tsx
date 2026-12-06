import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";

/** The card shown when the site's link is pasted into LinkedIn, iMessage or Slack. */
export const alt = `${profile.name}, backend and infra engineer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const photo = await readFile(join(process.cwd(), "public/me-headshot.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#EEF1F4", padding: 48 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 56,
            background: "#0E1729",
            borderRadius: 16,
            padding: "56px 64px",
            color: "#E6EBF2",
          }}
        >
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, color: "#5CC8B8" }}>michaelt244 ~ $ whoami</div>
            <div style={{ fontSize: 76, fontWeight: 700, marginTop: 20, lineHeight: 1.05 }}>{profile.name}</div>
            <div style={{ fontSize: 34, marginTop: 24, color: "#E6EBF2" }}>Backend and infra · SWE @ Zoox</div>
            <div style={{ fontSize: 26, marginTop: 16, color: "#9AA7B8" }}>Computer science and engineering at Santa Clara University</div>
          </div>
          <img src={src} width={300} height={375} alt="" style={{ borderRadius: 8, border: "6px solid #E6EBF2", objectFit: "cover" }} />
        </div>
      </div>
    ),
    size,
  );
}
