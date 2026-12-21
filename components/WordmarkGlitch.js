"use client";
import { useEffect, useRef } from "react";

// An occasional, subtle pixel glitch on the hero wordmark. Every 5 to 7 seconds
// one or two thin slices of the word break into pixel blocks, shift sideways
// (often with a faint ember-red ghost), easing out and back over about half a
// second. The real <h1> stays put for layout, screen readers and the ember
// collision map; during a burst only the torn rows are masked out of it. Paused
// in a hidden tab or once the hero has scrolled away. It deliberately ignores
// the OS reduced-motion setting.
export default function WordmarkGlitch({ target }) {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const wrap = cv.parentElement;
    const ctx = cv.getContext("2d");
    let el = null, art = null, dirty = true, timer = 0, alive = true;

    // Draw the word (crisp, and as two pixel grids) once, in device pixels.
    const build = () => {
      el = document.querySelector(target);
      const spans = el ? [...el.querySelectorAll("span")] : [];
      if (!spans.length) return null;
      const cs = getComputedStyle(spans[0]);
      const size = parseFloat(cs.fontSize);
      const lh = parseFloat(cs.lineHeight) || size;
      const d = Math.min(window.devicePixelRatio || 1, 2);
      const er = el.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      const P = Math.round(size * 0.25);
      const W = Math.ceil((er.width + P * 2) * d), H = Math.ceil((er.height + P * 2) * d);
      cv.width = W; cv.height = H;
      Object.assign(cv.style, {
        left: `${er.left - wr.left - P}px`, top: `${er.top - wr.top - P}px`,
        width: `${W / d}px`, height: `${H / d}px`,
        filter: `drop-shadow(0 ${size * 0.03}px ${size * 0.06}px rgba(0,0,0,0.9))`,
      });
      const layer = () => { const k = document.createElement("canvas"); k.width = W; k.height = H; return k; };

      const base = layer(), b = base.getContext("2d", { willReadFrequently: true });
      b.scale(d, d);
      b.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      b.fillStyle = cs.color;
      for (const sp of spans) {
        const r = sp.getBoundingClientRect(), m = b.measureText(sp.textContent);
        const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
        b.fillText(sp.textContent, r.left - er.left + P, r.top - er.top + (lh - (asc + desc)) / 2 + asc + P);
      }
      const px = b.getImageData(0, 0, W, H).data;
      const cover = (x, y, s) => {
        let n = 0, t = 0;
        for (let j = y; j < y + s && j < H; j += 2) for (let i = x; i < x + s && i < W; i += 2) { t++; if (px[(j * W + i) * 4 + 3] > 128) n++; }
        return t ? n / t : 0;
      };
      const grid = (s, color) => {
        const k = layer(), o = k.getContext("2d");
        o.fillStyle = color;
        for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) if (cover(x, y, s) > 0.4) o.fillRect(x, y, s, s);
        return k;
      };
      const sM = Math.max(2, Math.round(size * 0.03 * d)), sB = Math.max(3, Math.round(size * 0.045 * d));
      return {
        W, H, P, d, sM, sB, top: P * d + er.height * d * 0.02, bot: P * d + er.height * d * 1.02,
        mid: grid(sM, cs.color), big: grid(sB, cs.color), redM: grid(sM, "#ff3b2f"), redB: grid(sB, "#ff3b2f"),
      };
    };

    // A burst picks one or two slices and holds them for the whole burst, easing
    // their shift out and back so it reads as a slow tear rather than a flicker.
    // The real <h1> never moves: a CSS mask hides just the torn rows, and the
    // canvas draws only the displaced pixel strips on top.
    const pick = () => {
      const { sM, sB, top, bot } = art;
      const n = Math.random() < 0.6 ? 1 : 2;
      return Array.from({ length: n }, () => {
        const fine = Math.random() < 0.75;
        const st = fine ? sM : sB;
        return {
          fine, st,
          ya: Math.round((top + Math.random() * (bot - top)) / st) * st,
          hh: Math.random() < 0.3 ? st * 2 : st,
          dir: Math.random() < 0.5 ? -1 : 1,
          amp: Math.random() < 0.35 ? 2 : 1,
          ghost: Math.random() < 0.35,
        };
      });
    };

    const frame = (slices, k, frames) => {
      const { W, H, P, d, mid, big, redM, redB } = art;
      ctx.clearRect(0, 0, W, H);
      const ease = Math.sin((Math.PI * (k + 1)) / (frames + 1)); // 0 → 1 → 0
      const bands = [];
      for (const s of slices) {
        const src = s.fine ? mid : big, red = s.fine ? redM : redB;
        const dx = s.dir * s.st * Math.max(1, Math.round(s.amp * ease));
        if (s.ghost) {
          ctx.globalAlpha = 0.3 * ease;
          ctx.drawImage(red, 0, s.ya, W, s.hh, dx + Math.sign(dx) * s.st, s.ya, W, s.hh);
          ctx.globalAlpha = 1;
        }
        ctx.drawImage(src, 0, s.ya, W, s.hh, dx, s.ya, W, s.hh);
        for (let x = 0; x < W; x += s.st) if (Math.random() < 0.03) ctx.clearRect(x + dx, s.ya, s.st, s.st);
        bands.push([s.ya / d - P, (s.ya + s.hh) / d - P]);
      }
      // Hide the torn rows of the real word.
      bands.sort((a, b) => a[0] - b[0]);
      const stops = ["black 0px"];
      for (const [a, b] of bands) stops.push(`black ${a}px`, `transparent ${a}px`, `transparent ${b}px`, `black ${b}px`);
      stops.push("black 100%");
      const m = `linear-gradient(to bottom, ${stops.join(", ")})`;
      el.style.maskImage = m;
      el.style.webkitMaskImage = m;
    };

    const end = () => {
      if (art) ctx.clearRect(0, 0, art.W, art.H);
      if (el) { el.style.maskImage = ""; el.style.webkitMaskImage = ""; }
    };

    // One burst: about half a second (7 to 9 frames at ~16fps); sometimes a
    // second, shorter one just after.
    const burst = (frames, again) => {
      const slices = pick();
      let k = 0;
      const tick = () => {
        if (!alive) return;
        if (k >= frames) {
          end();
          if (again) timer = setTimeout(() => burst(5, false), 220);
          else schedule();
          return;
        }
        frame(slices, k++, frames);
        timer = setTimeout(tick, 60);
      };
      tick();
    };
    const schedule = (ms = 5000 + Math.random() * 2000) => {
      timer = setTimeout(() => {
        if (!alive) return;
        if (document.hidden || window.scrollY > 400) return schedule(1500);
        if (dirty) { art = build(); dirty = false; }
        if (!art) return schedule();
        burst(7 + Math.floor(Math.random() * 3), Math.random() < 0.2);
      }, ms);
    };

    const onResize = () => { dirty = true; };
    window.addEventListener("resize", onResize);
    // First glitch only after the intro has landed and the font is in.
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => alive && schedule(3500));

    return () => {
      alive = false;
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      end();
    };
  }, [target]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute" />;
}
