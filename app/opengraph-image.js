import { ImageResponse } from "next/og";
import { OG_SIZE, C, ogFonts, Mark, Wordmark, Embers, Fire, Mono } from "@/lib/og/card";

export const alt = "SykoNaught: brand, marketing and web. Built in the dark.";
export const size = OG_SIZE;
export const contentType = "image/png";

// The site's default share card: the home page hero, as a still.
export default async function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.void, position: "relative" }}>
        {await Fire({ kind: "default" })}
        <Embers count={150} />
        <div style={{ position: "absolute", top: 44, left: 56, right: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Mark size={52} />
          <Mono size={15} spacing={0.3}>sykonaught.com</Mono>
        </div>
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 20 }}>
          <Mono size={17} spacing={0.45}>Brand · Marketing · Web · Experiments</Mono>
          <div style={{ display: "flex", marginTop: 34 }}>
            <Wordmark size={196} />
          </div>
          <Mono size={20} spacing={0.5} color={C.blood} style={{ marginTop: 30 }}>Built in the dark</Mono>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
