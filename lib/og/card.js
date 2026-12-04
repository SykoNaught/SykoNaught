// Shared pieces for the site's share images (Open Graph / Twitter cards).
// Everything here is drawn by next/og, which only understands a subset of CSS:
// flexbox, absolute positioning and inline SVG. Fonts and images are read from
// lib/og so the cards look like the site and need no network at build time.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  void: "#070707",
  stone: "#a39d96", // the site's text grey
  smoke: "#8d8780",
  blood: "#b12222",
  ember: "#ff3b2f",
};

const dir = join(process.cwd(), "lib/og");
export const ogFile = (name) => readFile(join(dir, name));
export async function dataUrl(name, type) {
  return `data:${type};base64,${(await ogFile(name)).toString("base64")}`;
}

// The fonts the site uses. Project wordmark fonts are only loaded when needed.
export async function ogFonts(extra = []) {
  const list = [
    ["Metal Mania", "MetalMania-Regular.ttf", 400],
    ["JetBrains Mono", "JetBrainsMono-Regular.ttf", 400],
    ...extra,
  ];
  return Promise.all(list.map(async ([name, file, weight]) => ({ name, data: await ogFile(`fonts/${file}`), weight, style: "normal" })));
}

// The SykoNaught mark (same drawing as components/Logo.js).
export function Mark({ size = 48, color = C.stone }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path d="M10 24V10H24M76 10H90V24M90 76V90H76M24 90H10V76" stroke={color} strokeWidth="5" strokeLinecap="square" />
      <path d="M47 33.5H30.5Q24.5 33.5 24.5 39.5V44Q24.5 50 30.5 50H41Q47 50 47 56V60.5Q47 66.5 41 66.5H22" stroke={color} strokeWidth="7" />
      <path d="M53 70V30H60.36L71.5 54.09V30H78.5V70H71.14L60 45.91V70Z" fill={color} />
    </svg>
  );
}

// "SykoNaught" in Metal Mania, letter-spaced the same way as the home page hero.
const KERN = [0.05, 0.075, -0.055, -0.074, -0.031, -0.064, -0.029, 0.01, 0.027, 0];
export function Wordmark({ size, color = C.stone }) {
  return (
    <div style={{ display: "flex", fontFamily: "Metal Mania", fontSize: size, lineHeight: 1, color }}>
      {"SykoNaught".split("").map((ch, i) => (
        <span key={i} style={{ marginRight: KERN[i] * size }}>{ch}</span>
      ))}
    </div>
  );
}

// Rising embers like the site's ember field: short slanted streaks, thicker
// and brighter near the fire at the bottom. Deterministic, so builds match.
export function Embers({ count = 140, centerX = 600, spread = 620 }) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const items = Array.from({ length: count }, () => {
    const depth = rnd();
    const y = 640 - Math.pow(rnd(), 1.7) * 660;
    const x = centerX + (rnd() - 0.5) * 2 * spread * (0.45 + (y / 630) * 0.55);
    const heat = 1 - y / 630;
    const len = 4 + depth * 12;
    const g = Math.round(70 + rnd() * 110);
    return { x, y, len, w: depth > 0.8 ? 3 : 2, rot: 30 + rnd() * 35, color: `rgba(255,${g},${Math.round(g * 0.35)},${(0.25 + depth * 0.65) * (0.25 + heat * 0.75)})`, hot: depth > 0.9 };
  });
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", display: "flex" }}>
      {items.map((e, i) => (
        <div key={i} style={{ position: "absolute", left: e.x, top: e.y, width: e.w, height: e.len, borderRadius: 2, background: e.color, transform: `rotate(${e.rot}deg)`, boxShadow: e.hot ? "0 0 8px rgba(255,90,40,0.8)" : "none", display: "flex" }} />
      ))}
    </div>
  );
}

// The fire: a soft red glow rising from the bottom, baked into an image
// (next/og draws radial gradients in visible bands).
export async function Fire({ kind = "default" }) {
  const src = kind === "default" ? await dataUrl("fire-default.jpg", "image/jpeg") : await dataUrl(`fire-${kind}.png`, "image/png");
  return <img src={src} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />;
}

export const Mono = ({ children, size = 16, color = C.smoke, spacing = 0.35, style }) => (
  <div style={{ display: "flex", fontFamily: "JetBrains Mono", fontSize: size, letterSpacing: `${spacing}em`, textTransform: "uppercase", color, ...style }}>{children}</div>
);
