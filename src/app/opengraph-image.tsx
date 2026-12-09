import { ImageResponse } from "next/og";

export const alt = "Sunrise Jewels: handcrafted fine jewellery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background:
          "radial-gradient(circle at 0% 0%, #b8244f 0%, #9b1b3f 40%, #5e0b24 100%)",
        color: "#ffffff",
      }}
    >
      <div
        style={{
          fontSize: 26,
          letterSpacing: 10,
          textTransform: "uppercase",
          color: "#f0d48a",
        }}
      >
        Third-generation jewellers
      </div>
      <div
        style={{
          fontSize: 92,
          marginTop: 20,
          fontFamily: "serif",
          lineHeight: 1,
        }}
      >
        Sunrise Jewels
      </div>
      <div style={{ fontSize: 40, marginTop: 24, color: "#fbe6ec" }}>
        Handcrafted fine jewellery · Lab-grown & natural diamonds
      </div>
      <div style={{ display: "flex", marginTop: 48, gap: 16 }}>
        {["10KT · 14KT · 18KT gold", "Silver", "Platinum"].map((t) => (
          <div
            key={t}
            style={{
              fontSize: 24,
              padding: "12px 24px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.14)",
              border: "1px solid #f0d48a",
              color: "#fff",
            }}
          >
            {t}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
