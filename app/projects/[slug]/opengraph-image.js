import { ImageResponse } from "next/og";
import { projects, getProject } from "@/lib/projects";
import { OG_SIZE, C, ogFonts, dataUrl, Mark, Embers, Fire, Mono } from "@/lib/og/card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A project by SykoNaught";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

// The project's name, set the way the project page sets it (components/ProjectTitle.js).
async function Title({ p }) {
  if (p.wordmark === "penumbra")
    return <div style={{ display: "flex", fontFamily: "Cormorant Garamond", fontWeight: 300, fontSize: 64, letterSpacing: "0.42em", color: C.stone, textTransform: "uppercase" }}>{p.title}</div>;
  if (p.wordmark === "sykonova")
    return (
      <div style={{ display: "flex", fontFamily: "Orbitron", fontWeight: 500, fontSize: 104 }}>
        <span style={{ color: C.stone }}>Syko</span>
        <span style={{ color: "#52a2fb" }}>Nova</span>
      </div>
    );
  if (p.wordmark === "galaxy")
    return (
      <div style={{ display: "flex", flexDirection: "column", fontFamily: "Syncopate", fontSize: 66, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: 1.1 }}>
        <span style={{ fontWeight: 700, color: C.stone }}>Galaxy</span>
        <span style={{ fontWeight: 400, color: "#e0a526" }}>Planner</span>
      </div>
    );
  if (p.slug === "unfallen") return <img src={await dataUrl("unfallen-logo.png", "image/png")} width={540} height={Math.round((540 * 206) / 1116)} />;
  if (p.slug === "vast-games") return <img src={await dataUrl("vast-games-wordmark.svg", "image/svg+xml")} width={520} height={Math.round(520 / 3.7762)} />;
  return <div style={{ display: "flex", fontFamily: "Metal Mania", fontSize: 130, lineHeight: 0.9, color: C.stone }}>{p.title}</div>;
}

const extraFonts = {
  penumbra: [["Cormorant Garamond", "CormorantGaramond-Light.ttf", 300]],
  sykonova: [["Orbitron", "Orbitron-Medium.ttf", 500]],
  galaxy: [["Syncopate", "Syncopate-Regular.ttf", 400], ["Syncopate", "Syncopate-Bold.ttf", 700]],
};

export default async function ProjectOG({ params }) {
  const { slug } = await params;
  const p = getProject(slug);
  const cover = await dataUrl(`covers/${p.slug}.jpg`, "image/jpeg").catch(() => null);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.void, position: "relative" }}>
        {cover && <img src={cover} width={820} height={630} style={{ position: "absolute", right: 0, top: 0 }} />}
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", background: "linear-gradient(to right, #070707 0%, #070707 30%, rgba(7,7,7,0.78) 46%, rgba(7,7,7,0.15) 72%, rgba(7,7,7,0.05) 100%)" }} />
        <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex", background: "linear-gradient(to top, rgba(7,7,7,0.9) 0%, rgba(7,7,7,0) 40%, rgba(7,7,7,0) 80%, rgba(7,7,7,0.6) 100%)" }} />
        {await Fire({ kind: "project" })}
        <Embers count={90} centerX={300} spread={420} />
        <div style={{ position: "absolute", top: 44, left: 56, right: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <Mark size={46} />
            <div style={{ display: "flex", marginLeft: 16, fontFamily: "Metal Mania", fontSize: 30, color: C.stone }}>SykoNaught</div>
          </div>
          <Mono size={14} spacing={0.3} color={C.stone}>sykonaught.com</Mono>
        </div>
        <div style={{ position: "absolute", left: 56, bottom: 64, right: 420, display: "flex", flexDirection: "column" }}>
          <Mono size={16} spacing={0.35} color={p.accent}>{`${p.kicker}${p.client ? ` · ${p.client}` : ""}`}</Mono>
          <div style={{ display: "flex", marginTop: 26 }}>{await Title({ p })}</div>
          <Mono size={14} spacing={0.3} style={{ marginTop: 30 }}>{`${p.year} · ${p.role.slice(0, 3).join(" · ")}`}</Mono>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts(extraFonts[p.wordmark] ?? []) }
  );
}
