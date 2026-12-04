"use client";
import { useEffect, useRef } from "react";

// The arrival visual: embers and smoke rising from a low fire glow, drifting
// through a flow field. The pointer stirs the air. Canvas 2D, no libraries.
// It fades in from black and pauses when off-screen or in a hidden tab.
export default function EmberField({ className = "", obstacle }) {
  const ref = useRef(null);
  const frontRef = useRef(null); // embers draw here, above the page text

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    const front = frontRef.current;
    const fx = front.getContext("2d");
    const small = window.matchMedia("(max-width: 768px)").matches;
    // Start lighter on phones and low-end machines, then adapt to real frame times.
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    const COUNT = small ? 585 : weak ? 875 : 1500;
    let lastT = 0, slowFrames = 0, sampled = 0, lite = false;

    let w = 0, h = 0, dpr = 1, raf = 0, running = true, t = 0, fade = 0;
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, px: 0, py: 0 };
    const P = [];

    // Collision map for the text the embers bump into (the hero wordmark).
    // Each letter is drawn into a small offscreen mask, half resolution, in the
    // text's own coordinates; each frame only the text's offset is read, so the
    // map follows the scroll lift without being rebuilt.
    const MS = 0.5;
    let mask = null, mw = 0, mh = 0, mx0 = 0, my0 = 0, ox = 0, oy = 0, el = null;
    const buildMask = () => {
      el = obstacle ? document.querySelector(obstacle) : null;
      if (!el) { mask = null; return; }
      const spans = [...el.querySelectorAll("span")];
      if (!spans.length) return;
      const cs = getComputedStyle(spans[0]);
      const size = parseFloat(cs.fontSize);
      const lh = parseFloat(cs.lineHeight) || size;
      const er = el.getBoundingClientRect();
      const pad = size * 0.35;
      mw = Math.ceil((er.width + pad * 2) * MS); mh = Math.ceil((er.height + pad * 2) * MS);
      const oc = document.createElement("canvas"); oc.width = mw; oc.height = mh;
      const o = oc.getContext("2d", { willReadFrequently: true });
      o.scale(MS, MS);
      o.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#fff";
      for (const sp of spans) {
        const r = sp.getBoundingClientRect();
        const m = o.measureText(sp.textContent);
        const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
        // CSS puts half the spare line height above the font's ascent.
        const base = r.top - er.top + (lh - (asc + desc)) / 2 + asc;
        o.fillText(sp.textContent, r.left - er.left + pad, base + pad);
      }
      const d = o.getImageData(0, 0, mw, mh).data;
      mask = new Uint8Array(mw * mh);
      for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4 + 3] > 110 ? 1 : 0;
      const cr = canvas.getBoundingClientRect();
      mx0 = er.left - cr.left - pad; my0 = er.top - cr.top - pad;
      // Where the text sat relative to the canvas when the map was built.
      el._base = { x: er.left - cr.left, y: er.top - cr.top };
    };
    const solid = (x, y) => {
      const i = Math.floor((x - mx0 - ox) * MS), j = Math.floor((y - my0 - oy) * MS);
      return i >= 0 && j >= 0 && i < mw && j < mh && mask[j * mw + i] === 1;
    };

    const spawn = (p, initial) => {
      // Most particles are embers; some are slow, wide smoke wisps.
      p.smoke = Math.random() < 0.25;
      p.x = w * (0.5 + (Math.random() - 0.5) * (p.smoke ? 1.1 : 0.9) * (Math.random() * 0.6 + 0.4));
      p.y = initial ? Math.random() * h : h + Math.random() * 40;
      p.vx = 0;
      p.vy = -(p.smoke ? 0.3 + Math.random() * 0.4 : 0.7 + Math.random() * 1.75);
      p.life = 0;
      p.max = (p.smoke ? 500 : 320) + Math.random() * 320;
      p.size = p.smoke ? 18 + Math.random() * 40 : 1.4 + Math.random() * 2.6;
      p.heat = Math.random();
      p.seed = Math.random() * 1000;
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      front.width = canvas.width;
      front.height = canvas.height;
      fx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#070707";
      ctx.fillRect(0, 0, w, h);
    };

    // Smooth flow field from layered trig: cheap and good enough for smoke.
    const flow = (x, y, s) => {
      const a =
        Math.sin(x * 0.0021 + t * 0.21 + s * 0.001) +
        Math.cos(y * 0.0027 - t * 0.17) +
        Math.sin((x + y) * 0.0013 + t * 0.11);
      return a * 0.9;
    };

    const step = (now) => {
      // Adaptive quality: if frames run long for a while, halve the particles
      // and skip the soft smoke sprites (the costliest part).
      if (lastT && now) {
        const dt = now - lastT;
        if (sampled < 240) { sampled++; if (dt > 24) slowFrames++; }
        if (!lite && sampled >= 90 && slowFrames / sampled > 0.4) { lite = true; P.length = Math.floor(P.length / 2); }
      }
      lastT = now || 0;
      t += 0.016;
      fade = Math.min(1, fade + 0.006);
      mouse.vx *= 0.9; mouse.vy *= 0.9;

      // Clear the frame fully each time, so nothing smears behind the embers.
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#070707";
      ctx.fillRect(0, 0, w, h);

      // Low fire glow below the horizon.
      const g = ctx.createRadialGradient(w / 2, h * 1.08, 0, w / 2, h * 1.08, Math.max(w, h) * 0.75);
      g.addColorStop(0, `rgba(203,42,28,${0.36 * fade})`);
      g.addColorStop(0.45, `rgba(120,22,16,${0.16 * fade})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";
      fx.clearRect(0, 0, w, h);
      fx.globalCompositeOperation = "lighter";
      fx.lineCap = "round";
      // Follow the text as it lifts on scroll; stop colliding once it has faded.
      if (mask && el) {
        if (window.scrollY > 420) { ox = 1e6; } else {
          // Measured against the canvas, so page scroll cancels out and only
          // the text's own lift moves the map.
          const er = el.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
          ox = er.left - cr.left - el._base.x; oy = er.top - cr.top - el._base.y;
        }
      }
      for (const p of P) {
        p.life++;
        const ang = flow(p.x, p.y, p.seed);
        p.vx += Math.cos(ang) * (p.smoke ? 0.02 : 0.035);
        p.vy += Math.sin(ang) * 0.025 - (p.smoke ? 0.002 : 0.018);

        // Stir: push away from the pointer and drag along its motion.
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 32000) {
          const f = (1 - d2 / 32000);
          p.vx += (dx / Math.sqrt(d2 + 1)) * f * 0.6 + mouse.vx * f * 0.05;
          p.vy += (dy / Math.sqrt(d2 + 1)) * f * 0.6 + mouse.vy * f * 0.05;
        }

        p.vx *= 0.96; p.vy *= 0.985;

        // Embers bounce off the letters and slide along them; smoke drifts behind.
        if (mask && !p.smoke && solid(p.x + p.vx, p.y + p.vy)) {
          // Surface normal from the mask around the hit point.
          const hx = p.x + p.vx, hy = p.y + p.vy;
          let nx = (solid(hx - 4, hy) ? 1 : 0) - (solid(hx + 4, hy) ? 1 : 0);
          let ny = (solid(hx, hy - 4) ? 1 : 0) - (solid(hx, hy + 4) ? 1 : 0);
          if (!nx && !ny) { nx = -p.vx; ny = -p.vy; }
          const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
          const vn = p.vx * nx + p.vy * ny;
          if (vn < 0) {
            // Reflect the inward part with a little bounce, keep most of the slide.
            p.vx -= 1.35 * vn * nx; p.vy -= 1.35 * vn * ny;
            p.vx *= 0.9; p.vy *= 0.9;
          }
          if (solid(p.x, p.y)) { p.x += nx * 1.5; p.y += ny * 1.5; }
        } else if (mask && !p.smoke && solid(p.x, p.y)) {
          p.y += 2; // started inside a letter: ease it out underneath
        }
        p.x += p.vx; p.y += p.vy;

        const k = p.life / p.max;
        if (k >= 1 || p.y < -60 || p.x < -80 || p.x > w + 80) { spawn(p, false); continue; }
        const env = Math.sin(Math.PI * k) * fade;

        if (p.smoke) {
          if (lite) continue;
          const s = p.size * (0.6 + k * 1.6);
          const sg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s);
          sg.addColorStop(0, `rgba(120,70,60,${0.07 * env})`);
          sg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = sg;
          ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2);
        } else {
          const cool = k * (0.6 + p.heat * 0.4);
          const r = 255, gg = Math.round(190 - cool * 150), b = Math.round(90 - cool * 70);
          const flick = 0.75 + Math.sin(t * 12 + p.seed) * 0.25;
          const c = `rgba(${r},${gg},${b},${0.92 * env * flick})`;
          const s = p.size * (1 - k * 0.5);
          // A short spark streak along its own motion (drawn fresh each frame,
          // so nothing smears).
          fx.strokeStyle = c;
          fx.lineWidth = s * 0.8;
          fx.beginPath();
          fx.moveTo(p.x, p.y);
          fx.lineTo(p.x - p.vx * 3.5, p.y - p.vy * 3.5);
          fx.stroke();
        }
      }
      if (running) raf = requestAnimationFrame(step);
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      mouse.vx = x - mouse.px; mouse.vy = y - mouse.py;
      mouse.px = mouse.x = x; mouse.py = mouse.y = y;
    };
    const onLeave = () => { mouse.x = mouse.y = -9999; };

    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(step); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    // Draw only while at least one pixel of the hero is on screen and the tab is showing.
    let inView = true;
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView && !document.hidden ? start() : stop(); });
    const onVis = () => (document.hidden || !inView ? stop() : start());

    resize();
    // Build the collision map once the font is in and the letters have landed.
    let maskTimer = 0;
    const queueMask = (ms) => { clearTimeout(maskTimer); maskTimer = setTimeout(() => { if (document.fonts) document.fonts.ready.then(buildMask); else buildMask(); }, ms); };
    queueMask(1600);
    for (let i = 0; i < COUNT; i++) { const p = {}; spawn(p, true); p.life = Math.random() * p.max * 0.8; P.push(p); }
    const onResize = () => { resize(); queueMask(250); };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    io.observe(canvas);
    raf = requestAnimationFrame(step);

    return () => {
      stop(); io.disconnect();
      window.removeEventListener("resize", onResize);
      clearTimeout(maskTimer);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Two canvases: smoke and the fire glow sit behind the page text, and the
  // embers sit in front of it, so sparks pass over the letters.
  return (
    <>
      <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />
      <canvas ref={frontRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 block h-full w-full" />
    </>
  );
}
