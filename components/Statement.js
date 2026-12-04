"use client";
import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";

// The statement after the hero. It stays pinned while you scroll and burns
// in word by word: an ember edge runs across each word leaving it charred then
// lit, with a steady stream of sparks and a little smoke off the edge. The last word lights just as the section ends, so the
// page moves straight on to the projects with no dead scrolling.
const text = "I help to give our games and the studio behind them a face: the brand, marketing and online presence. Outside of that, I also work on solo games, tools, living visuals and AI that listens, learns, and maybe one day even feels.";
const hot = new Set(["face:"]);
// A ragged burn edge: a block that is solid on the left half and clear on the
// right, with the boundary torn up by noise. Each word gets its own seed so no
// two edges look the same. Used as a mask band that rides along the burn line.
const RAG = (seed) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cfilter id='r' x='-60%25' y='-20%25' width='220%25' height='140%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.045 0.11' numOctaves='3' seed='${seed}'/%3E%3CfeDisplacementMap in='SourceGraphic' scale='46' xChannelSelector='R' yChannelSelector='G'/%3E%3C/filter%3E%3Crect x='-60' y='-20' width='110' height='140' filter='url(%23r)'/%3E%3C/svg%3E")`;
// Blend two #rrggbb colours: t = 0 gives a, 1 gives b. Returns #rrggbb.
const mix = (a, b, t) => {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, "0")).join("");
};
// A soft, glowing heat band tinted ember orange, cut to the same ragged shape
// as the edge. The noise is large and blurred so it reads as smouldering
// patches, not grain, and it slowly shifts (SVG animate) so the burn looks alive.
const EMBER = (seed, live) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cfilter id='e' x='-60%25' y='-20%25' width='220%25' height='140%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.07 0.045' numOctaves='2' seed='${seed + 40}' result='n'%3E${live ? "%3Canimate attributeName='baseFrequency' values='0.07 0.045;0.095 0.06;0.06 0.05;0.07 0.045' dur='1.6s' repeatCount='indefinite'/%3E" : ""}%3C/feTurbulence%3E%3CfeColorMatrix in='n' values='0 0 0 0 1 0 0 0 0 0.42 0 0 0 0 0.1 0 0 0 3.2 -1.15' result='s'/%3E%3CfeGaussianBlur in='s' stdDeviation='1.6' result='b'/%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.05 0.12' numOctaves='3' seed='${seed}' result='c'/%3E%3CfeDisplacementMap in='SourceGraphic' in2='c' scale='46' xChannelSelector='R' yChannelSelector='G' result='d'/%3E%3CfeComposite in='b' in2='d' operator='in'/%3E%3C/filter%3E%3Crect x='22' y='-20' width='56' height='140' filter='url(%23e)'/%3E%3C/svg%3E")`;


const MASK_SIZE = "24% 100%, 100% 100%, 100% 100%";

function Word({ w, i, start, span, p, sparks }) {
  const ref = useRef(null);
  // Words burn strictly one after another (one burn edge), each getting scroll
  // in proportion to its length, so the edge moves at one steady speed.
  const k = useTransform(p, [start, start + span], [0, 1]);
  const final = hot.has(w) ? "#b12222" : "#a39d96";
  // A ragged burn edge eats across the word: unlit ash ahead, a speckled band
  // of embers at the edge, char just behind it, then the final colour.
  const front = useTransform(k, [0, 1], [-14, 124]);
  // The shifting version only while the word is burning: an animated SVG costs
  // a repaint every frame, so words at rest use the still one.
  const rag = RAG(i + 3), emberStill = EMBER(i + 3, false), emberLive = EMBER(i + 3, true);
  // Heat: 1 while the edge is moving, cooling to 0 soon after scrolling stops,
  // so a word left half-burned settles to a plain edge instead of glowing.
  const heat = useMotionValue(0);
  // Which way the edge last moved: 1 burning in (scrolling down), -1 burning
  // back out (scrolling up). The hot trail always sits behind the moving edge.
  const dir = useMotionValue(1);
  // The glow (orange edge, ember specks) follows the heat and fades when you
  // stop. The char does not: a scorch mark stays along the edge, deeper while
  // burning and settling to a softer mark at rest, until the edge moves again.
  const bg = useTransform([front, heat, dir], ([f, h, d]) => {
    const cs = 0.6 + 0.4 * h; // char strength
    const tw = 9 + 11 * h; // char trail width (% of the word)
    const edge = mix(mix(final, "#120c0a", cs), "#ff6a1f", h); // char at rest, hot orange while burning
    const ember = h > 0.002 ? emberLive : emberStill;
    return d > 0
      ? `${ember}, linear-gradient(90deg, ${final} ${f - 6 - tw}%, ${mix(final, "#3a2a24", cs)} ${f - 6 - tw * 0.4}%, ${mix(final, "#120c0a", cs)} ${f - 5}%, ${edge} ${f - 1}%, #a39d96 ${f + 8}%)`
      : `${ember}, linear-gradient(90deg, ${final} ${f - 3}%, ${edge} ${f + 1}%, ${mix("#a39d96", "#120c0a", cs)} ${f + 6}%, ${mix("#a39d96", "#3a2a24", cs)} ${f + 6 + tw * 0.4}%, #a39d96 ${f + 6 + tw}%)`;
  });
  // The speckled ember band straddles the edge, leaning into the trail, and
  // shrinks away as it cools.
  const bandSize = useTransform(heat, (h) => `${22 * h}% 100%, 100% 100%`);
  const bandPos = useTransform([front, heat, dir], ([f, h, d]) =>
    `${h > 0.002 ? (f - (d > 0 ? 13 : 9) * h) / (1 - 0.22 * h) : 0}% 0, 0 0`
  );
  // What shows: everything left of the ragged edge, a faint 12% of the rest,
  // and when burning back out, the char trail fading off to the right.
  const mask = useTransform([front, heat, dir], ([f, h, d]) =>
    `${rag}, linear-gradient(90deg, #000 ${f - 9}%, ${d > 0 ? `transparent ${f - 9}%` : `rgba(0,0,0,${0.45 + 0.3 * h}) ${f}%, transparent ${f + 10 + 16 * h}%`}), linear-gradient(rgba(0,0,0,0.12), rgba(0,0,0,0.12))`
  );
  const maskPos = useTransform(front, (f) => `${(f - 12) / 0.76}% 0, 0 0, 0 0`);
  const cool = useRef(null), idle = useRef(0), warming = useRef(false);
  useEffect(() => () => clearTimeout(idle.current), []);

  // Sparks stream off the burn edge as it moves, either way you scroll, so
  // the amount is the same for every stretch of text, however fast you scroll.
  useMotionValueEvent(front, "change", (f) => {
    const prev = front.getPrevious() ?? f;
    const e0 = Math.min(1, Math.max(0, prev / 100)), e1 = Math.min(1, Math.max(0, f / 100));
    if (e1 !== e0 && ref.current) sparks.current?.(ref.current, e0, e1);
    if (f !== prev) dir.set(f > prev ? 1 : -1);
    // Heat up while the edge is inside the word and moving; cool once it stops.
    // Both ways are eased, so the glow and the char mark left at rest fade in
    // and out instead of snapping. A tiny creep at the end of the scroll
    // easing does not count as moving.
    if (f > -4 && f < 104 && Math.abs(f - prev) > 0.08) {
      clearTimeout(idle.current);
      if (!warming.current) {
        cool.current?.stop();
        warming.current = true;
        cool.current = animate(heat, 1, { duration: 0.12, ease: "easeOut" });
      }
      idle.current = setTimeout(() => {
        warming.current = false;
        cool.current?.stop();
        cool.current = animate(heat, 0, { duration: 0.9, ease: "easeInOut" });
      }, 90);
    }
  });

  return (
    <>
      <motion.span
        ref={ref}
        style={{ backgroundImage: bg, backgroundSize: bandSize, backgroundPosition: bandPos, backgroundRepeat: "no-repeat, no-repeat", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
          WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: MASK_SIZE, maskSize: MASK_SIZE, WebkitMaskPosition: maskPos, maskPosition: maskPos, WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat" }}
        className={hot.has(w) ? "font-fell text-[1.22em] font-normal leading-none" : undefined}
      >
        {w}
      </motion.span>{" "}
    </>
  );
}

// A light canvas over the statement for the sparks. It only animates while
// sparks are alive, then stops.
function Sparks({ api }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const x = c.getContext("2d");
    const S = [], M = []; // sparks, smoke
    let raf = 0, dpr = 1, w = 0, h = 0;
    const size = () => {
      const r = c.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const tick = () => {
      x.clearRect(0, 0, w, h);
      x.globalCompositeOperation = "source-over";
      for (let i = M.length - 1; i >= 0; i--) {
        const m = M[i];
        m.life++; m.x += m.vx + Math.sin((m.life + i * 7) * 0.05) * 0.25; m.y += m.vy;
        const k = m.life / m.max;
        if (k >= 1) { M.splice(i, 1); continue; }
        const rad = m.size * (1 + k * 2.2);
        const g = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, rad);
        g.addColorStop(0, `rgba(120,112,106,${0.12 * Math.sin(Math.PI * k)})`);
        g.addColorStop(1, "rgba(120,112,106,0)");
        x.fillStyle = g;
        x.fillRect(m.x - rad, m.y - rad, rad * 2, rad * 2);
      }
      x.globalCompositeOperation = "lighter";
      x.lineCap = "round";
      for (let i = S.length - 1; i >= 0; i--) {
        const s = S[i];
        s.life++;
        s.vy += 0.025; s.vx *= 0.975; s.vy *= 0.975; // a little gravity and drag
        s.x += s.vx; s.y += s.vy;
        const k = s.life / s.max;
        if (k >= 1) { S.splice(i, 1); continue; }
        const g = Math.round(200 - k * 140), b = Math.round(110 - k * 90);
        x.strokeStyle = `rgba(255,${g},${b},${(1 - k) * 0.95})`;
        x.lineWidth = s.size * (1 - k * 0.6);
        x.beginPath();
        x.moveTo(s.x, s.y);
        x.lineTo(s.x - s.vx * 3.5, s.y - s.vy * 3.5);
        x.stroke();
      }
      raf = S.length || M.length ? requestAnimationFrame(tick) : 0;
    };
    let sparkDebt = 0, smokeDebt = 0;
    api.current = (el, e0, e1) => {
      const cr = c.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // e1 is where the edge is now; dx is how far it moved (in either direction).
      const edge = r.left - cr.left + e1 * r.width, dx = Math.abs(e1 - e0) * r.width;
      sparkDebt += dx * 0.2; // sparks per pixel of burn
      smokeDebt += dx / 55;   // a wisp of smoke every ~55px
      for (; sparkDebt >= 1; sparkDebt--) {
        if (S.length >= 260) { sparkDebt = 0; break; }
        // Born right at the burn edge, on the letter that is catching, and
        // thrown mostly upward so they stay near it.
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
        const v = 0.6 + Math.random() * 1.5;
        S.push({
          x: edge + (Math.random() - 0.5) * 4,
          y: r.top - cr.top + r.height * (0.3 + Math.random() * 0.55),
          vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          life: 0, max: 30 + Math.random() * 30, size: 1.2 + Math.random() * 1.8,
        });
      }
      for (; smokeDebt >= 1; smokeDebt--) {
        if (M.length >= 90) { smokeDebt = 0; break; }
        M.push({
          x: edge,
          y: r.top - cr.top + r.height * (0.3 + Math.random() * 0.4),
          vx: (Math.random() - 0.5) * 0.4, vy: -0.35 - Math.random() * 0.5,
          life: 0, max: 90 + Math.random() * 60, size: r.height * (0.25 + Math.random() * 0.25),
        });
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    size();
    window.addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); api.current = null; };
  }, [api]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 h-full w-full" />;
}

export default function Statement() {
  const ref = useRef(null);
  const sparks = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.4, restDelta: 0.0005 });
  const p = useTransform(smooth, [0.02, 0.96], [0, 1]);
  const bar = useTransform(p, [0, 1], [0, 1]);
  const cue = useTransform(p, [0.85, 1], [1, 0]);
  const words = text.split(" ");
  // Share of the scroll per word: its letters (the larger serif words count a
  // little more) plus a short beat for the space after it.
  const weights = words.map((w) => w.length * (hot.has(w) ? 1.22 : 1) + 0.4);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const slots = weights.map((wt) => { const s0 = acc / total; acc += wt; return { start: s0, span: (wt - 0.4) / total }; });
  return (
    <section ref={ref} className="relative h-[220vh]" aria-label="Introduction">
      <div className="sticky top-0 flex h-[100svh] items-center">
        <Sparks api={sparks} />
        <div className="mx-auto grid w-full max-w-[1600px] gap-8 px-6 md:grid-cols-12 md:gap-10 md:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-smoke md:col-span-2 md:pt-5">Who</p>
          <p className="sr-only">{text}</p>
          <p aria-hidden="true" className="relative text-[clamp(2rem,4.6vw,4.6rem)] font-medium leading-[1.08] tracking-tight md:col-span-10">
            {words.map((w, i) => <Word key={i} w={w} i={i} start={slots[i].start} span={slots[i].span} p={p} sparks={sparks} />)}
          </p>
        </div>

        {/* Keep scrolling: a progress line that fills as the words light, with a nudge */}
        <motion.div style={{ opacity: cue }} aria-hidden="true" className="absolute inset-x-0 bottom-8 mx-auto flex max-w-[1600px] items-center gap-5 px-6 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60 md:bottom-10 md:px-10">
          <span className="flex items-center gap-3 whitespace-nowrap">
            <motion.span animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }} className="text-ember">&darr;</motion.span>
            Keep scrolling
          </span>
          <span className="relative h-px flex-1 overflow-hidden bg-white/10">
            <motion.span style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-ember/70" />
          </span>
        </motion.div>
      </div>
    </section>
  );
}
