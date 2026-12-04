"use client";
import { motion, useScroll, useTransform } from "motion/react";
import EmberField from "./EmberField";

const word = "SykoNaught".split("");
// Space after each letter (em), measured from the Metal Mania outlines so every
// pair sits just apart: no overlaps, and an even sliver of space between them.
const kern = [0.05, 0.075, -0.055, -0.074, -0.031, -0.064, -0.029, 0.01, 0.027, 0];

export default function Hero() {
  const { scrollY } = useScroll();
  const fade = useTransform(scrollY, [0, 500], [1, 0]);
  const lift = useTransform(scrollY, [0, 700], [0, -140]);

  return (
    <section className="relative h-[100svh] min-h-[680px] overflow-hidden bg-void">
      <div className="absolute inset-0">
        <EmberField obstacle="[data-ember-wall]" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_0%,rgba(7,7,7,0.55)_70%,#070707_100%)]" />

      <motion.div style={{ opacity: fade, y: lift }} className="pointer-events-none relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <p className="hero-in mb-8 font-mono text-[11px] uppercase tracking-[0.45em] text-smoke" style={{ "--d": "0.55s" }}>
          Brand · Marketing · Web · Experiments
        </p>

        <h1 data-ember-wall className="hero-wordmark font-display text-[clamp(4.2rem,16vw,15rem)] leading-[0.82]" aria-label="SykoNaught">
          {word.map((ch, i) => (
            <span key={i} aria-hidden="true" className="hero-in inline-block" style={{ "--d": `${0.05 + i * 0.035}s`, marginRight: `${kern[i]}em` }}>
              {ch}
            </span>
          ))}
        </h1>

        <p className="hero-in mt-8 font-mono text-[clamp(0.8rem,1.2vw,1rem)] uppercase tracking-[0.5em] text-blood" style={{ "--d": "0.5s" }}>
          Built in the dark
        </p>
      </motion.div>

      <motion.div
        style={{ opacity: fade }}
        className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1600px] items-end justify-center px-6 pb-8 md:justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-smoke md:px-10"
      >
        <span className="hero-in hidden md:block" style={{ "--d": "0.8s" }}>Independent creative</span>
        <span className="hero-in flex flex-col items-center gap-3" style={{ "--d": "0.8s" }}>
          <span className="relative h-14 w-px overflow-hidden bg-white/10">
            <motion.span className="absolute left-0 top-0 h-5 w-px bg-ember" animate={{ y: [-20, 56] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
          </span>
          Scroll
        </span>
        <span className="hero-in hidden text-right md:block" style={{ "--d": "0.8s" }}>Now · Brand & web at Vast Games</span>
      </motion.div>
    </section>
  );
}
