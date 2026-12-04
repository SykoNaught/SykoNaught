import { ImageResponse } from "next/og";

export const alt = "SykoNaught: brand, marketing and web";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const embers = Array.from({ length: 90 }, (_, i) => ({
    x: 600 + Math.sin(i * 12.9898) * 420 * ((i % 7) / 7),
    y: 630 - ((i * 37) % 560),
    s: 2 + (i % 3),
    o: 0.25 + ((i * 13) % 10) / 14,
  }));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#070707", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -300, height: 600, display: "flex", background: "radial-gradient(ellipse at center, rgba(196,40,28,0.45), rgba(7,7,7,0) 65%)" }} />
        {embers.map((e, i) => (
          <div key={i} style={{ position: "absolute", left: e.x, top: e.y, width: e.s, height: e.s, background: `rgba(255,${150 - (i % 5) * 20},70,${e.o})`, display: "flex" }} />
        ))}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontSize: 22, letterSpacing: 12, color: "#8d8780", textTransform: "uppercase" }}>Brand · Marketing · Web</div>
          <div style={{ fontSize: 160, color: "#efe9df", fontWeight: 800, letterSpacing: -6, marginTop: 10 }}>SykoNaught</div>
          <div style={{ fontSize: 26, letterSpacing: 14, color: "#b12222", textTransform: "uppercase", marginTop: 8 }}>Built in the dark</div>
        </div>
      </div>
    ),
    size
  );
}
