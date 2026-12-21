"use client";
import { useEffect, useRef } from "react";

// An occasional, subtle pixel glitch on the hero wordmark. Every 5 to 7 seconds
// one or two thin slices of the word break into pixel blocks, shift sideways
// (often with a faint ember-red ghost) and snap back within a few frames. The real <h1> stays in place for layout, screen readers and the
// ember collision map; it is only hidden for the few frames a burst lasts, while
// this canvas draws the glitched copy. Paused in a hidden tab or once the hero
// has scrolled away. It deliberately ignores the OS reduced-motion setting.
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
        W, H, base, sM, sB, top: P * d + er.height * d * 0.02, bot: P * d + er.height * d * 1.02,
        mid: grid(sM, cs.color), big: grid(sB, cs.color), redM: grid(sM, "#ff3b2f"), redB: grid(sB, "#ff3b2f"),
      };
    };

    const frame = () => {
      const { W, H, base, sM, sB, top, bot, mid, big, redM, redB } = art;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(base, 0, 0);
      // Usually one slice; fairly often a second.
      const n = Math.random() < 0.6 ? 1 : 2;
      for (let q = 0; q < n; q++) {
        const fine = Math.random() < 0.75;
        const src = fine ? mid : big, red = fine ? redM : redB, st = fine ? sM : sB;
        const ya = Math.round((top + Math.random() * (bot - top)) / st) * st;
        const hh = Math.random() < 0.3 ? st * 2 : st;
        const dx = (Math.random() < 0.5 ? -1 : 1) * st * (Math.random() < 0.35 ? 2 : 1);
        ctx.clearRect(0, ya, W, hh);
        if (Math.random() < 0.35) {
          ctx.globalAlpha = 0.3;
          ctx.drawImage(red, 0, ya, W, hh, dx + (dx >= 0 ? st : -st), ya, W, hh);
          ctx.globalAlpha = 1;
        }
        ctx.drawImage(src, 0, ya, W, hh, dx, ya, W, hh);
        for (let x = 0; x < W; x += st) if (Math.random() < 0.03) ctx.clearRect(x + dx, ya, st, st);
      }
    };

    const end = () => {
      if (art) ctx.clearRect(0, 0, art.W, art.H);
      if (el) el.style.visibility = "";
    };

    // One burst: 3 to 4 frames at ~30fps; sometimes a quick second one.
    const burst = (frames, again) => {
      let i = 0;
      const tick = () => {
        if (!alive) return;
        if (i++ >= frames) {
          end();
          if (again) timer = setTimeout(() => burst(3, false), 140);
          else schedule();
          return;
        }
        frame();
        timer = setTimeout(tick, 33);
      };
      el.style.visibility = "hidden";
      tick();
    };

    const schedule = (ms = 5000 + Math.random() * 2000) => {
      timer = setTimeout(() => {
        if (!alive) return;
        if (document.hidden || window.scrollY > 400) return schedule(1500);
        if (dirty) { art = build(); dirty = false; }
        if (!art) return schedule();
        burst(3 + Math.floor(Math.random() * 2), Math.random() < 0.2);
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
