import SocialIcon from "@/components/SocialIcon";

// The header's channel links as one segmented pill: brand mark + name (just the
// mark on small phones). `hover` lists the hover effects, joined with "+":
//   fill  – a half see-through cream panel wipes up; the text turns black and
//           semibold so it stays readable on it (a monospace font, so the
//           heavier weight doesn't change the width)
//   ember – the mark turns ember red and lifts, a thin red line grows along the bottom
//   roll  – the name rolls up and a fresh copy rolls in, the mark grows slightly
export const channels = [
  { href: "https://www.youtube.com/@sykonaught", label: "YouTube", icon: "youtube" },
  { href: "https://www.tiktok.com/@sykonaught", label: "TikTok", icon: "tiktok" },
  { href: "https://x.com/sykonaught_x", label: "X", icon: "x" },
];

export default function SocialPill({ hover = "fill+ember+roll" }) {
  const fx = new Set(hover.split("+"));
  // Every moving part has will-change-transform, so it stays on its own layer
  // the whole time. Without it the browser drops the layer when a transition
  // ends and re-snaps it to the pixel grid: TikTok sits on a half pixel, so its
  // red line visibly twitched just after the hover finished.
  return (
    <ul className="flex items-center divide-x divide-white/10 overflow-hidden rounded-full border border-white/15 bg-void/50 backdrop-blur">
      {channels.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={l.label}
            className={`group/s relative flex items-center gap-2.5 px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.25em] text-bone/60 transition-colors duration-300 sm:px-5 ${
              fx.has("fill") ? "hover:font-semibold hover:text-black" : "hover:text-stone"
            } ${fx.has("roll") && !fx.has("fill") ? "hover:bg-white/[0.06]" : ""}`}
          >
            {fx.has("fill") && (
              <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-bone/55 will-change-transform transition-transform duration-500 ease-out-expo group-hover/s:scale-y-100" />
            )}
            {fx.has("ember") && (
              <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-px scale-x-0 bg-ember will-change-transform transition-transform duration-500 ease-out-expo group-hover/s:scale-x-100" />
            )}
            <SocialIcon
              name={l.icon}
              className={`relative h-3.5 w-3.5 will-change-transform transition-all duration-300 ease-out-expo ${
                fx.has("ember") ? "group-hover/s:-translate-y-px group-hover/s:text-ember" : ""
              } ${fx.has("roll") ? "group-hover/s:scale-110" : ""}`}
            />
            {fx.has("roll") ? (
              <span className="relative -mr-[0.25em] hidden h-[1.2em] overflow-hidden leading-[1.2em] sm:block">
                <span className="block will-change-transform transition-transform duration-500 ease-out-expo group-hover/s:-translate-y-full">{l.label}</span>
                <span aria-hidden="true" className="absolute left-0 top-full block will-change-transform transition-transform duration-500 ease-out-expo group-hover/s:-translate-y-full">{l.label}</span>
              </span>
            ) : (
              // Negative margin cancels the letter-spacing after the last letter, so the label sits centred
              <span className="relative -mr-[0.25em] hidden sm:inline">{l.label}</span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
