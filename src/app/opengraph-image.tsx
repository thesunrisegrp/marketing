import { ImageResponse } from "next/og";

export const alt = "The Sunrise Group · Jewellers: handcrafted fine jewellery";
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
          "linear-gradient(135deg, #fbf8f3 0%, #f7ebe8 55%, #e8d9c5 100%)",
        color: "#5c1426",
      }}
    >
      <div
        style={{
          fontSize: 26,
          letterSpacing: 10,
          textTransform: "uppercase",
          color: "#b08d57",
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
        The Sunrise Group
      </div>
      <div style={{ fontSize: 40, marginTop: 24, color: "#2a1b1f" }}>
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
              background: "#7b1e34",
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
