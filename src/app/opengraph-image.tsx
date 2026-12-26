import { ImageResponse } from "next/og";

export const alt =
  "Yozaimpex — Cricket, Football, Running & Training Gear UK";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px",
          background: "#0E1116",
          color: "#F5F2E9",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: 6,
            color: "#D6FF3F",
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          {"Yozaimpex"}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.08,
          }}
        >
          <span>{"Play Louder."}</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 32,
            color: "#B9BDC7",
            marginTop: 36,
          }}
        >
          {"Cricket, football, running & training gear — UK delivery"}
        </div>
      </div>
    ),
    size,
  );
}
