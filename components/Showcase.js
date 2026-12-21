"use client";
import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from "motion/react";
import LazyVideo from "./LazyVideo";
import ProjectTitle from "@/components/ProjectTitle";
import Icon from "@/components/Icon";

// Featured projects as one pinned, full-screen stage. Scrolling holds each
// project on screen for a beat, then the next one rises out of the bottom of
// the frame in a widening arc (like a sun coming up) while the current one
// sinks back and dims. Progress is spring-smoothed so it eases between steps.
export default function Showcase({ projects }) {
  const ref = useRef(null);
  const n = projects.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6, restDelta: 0.0005 });
  // u runs 0 → n-1: whole numbers are "resting on project i".
  const u = useTransform(p, (v) => v * (n - 1));
  const bar = useTransform(p, (v) => `${(v * 100).toFixed(2)}%`);

  return (
    <section ref={ref} aria-label="Featured projects" className="relative bg-void" style={{ height: `${n * 150}svh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {projects.map((proj, i) => (
          <Panel key={proj.slug} project={proj} index={i} total={n} u={u} />
        ))}

        {/* Progress rail */}
        <div className="pointer-events-none absolute bottom-6 left-6 right-6 z-30 flex items-center gap-4 md:left-12 md:right-12">
          <div className="relative h-px flex-1 bg-white/10">
            <motion.div className="absolute inset-y-0 left-0 bg-bone/70" style={{ width: bar }} />
          </div>
          <div className="flex gap-3 font-mono text-[10px] uppercase tracking-[0.25em]">
            {projects.map((proj, i) => (
              <Dot key={proj.slug} u={u} i={i} label={proj.title} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Dot({ u, i, label }) {
  const o = useTransform(u, (v) => (Math.abs(v - i) < 0.5 ? 1 : 0.35));
  return <motion.span style={{ opacity: o }} className="hidden text-stone sm:inline">{label}</motion.span>;
}

const clamp = (x) => Math.min(1, Math.max(0, x));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function Panel({ project: p, index: i, total, u }) {
  // Reveal: 0 → 1 while u goes from i-0.75 to i-0.15 (project 0 starts revealed).
  const reveal = useTransform(u, (v) => (i === 0 ? 1 : easeInOut(clamp((v - (i - 0.75)) / 0.6))));
  // Leave: 0 → 1 while the next project reveals over this one.
  const leave = useTransform(u, (v) => (i === total - 1 ? 0 : easeInOut(clamp((v - (i + 0.25)) / 0.6))));

  const radius = useTransform(reveal, (r) => r * 160);
  const clip = useMotionTemplate`circle(${radius}% at 50% 115%)`;
  const mediaScale = useTransform([reveal, leave], ([r, l]) => 1.25 - 0.25 * r - 0.08 * l);
  const panelScale = useTransform(leave, (l) => 1 - 0.06 * l);
  const dim = useTransform(leave, (l) => l * 0.85);
  const textIn = useTransform(reveal, (r) => clamp((r - 0.55) / 0.45));
  const textY = useTransform(textIn, (t) => (1 - t) * 60);
  const textOut = useTransform(leave, (l) => 1 - clamp(l / 0.4));
  const textO = useTransform([textIn, textOut], ([a, b]) => Math.min(a, b));
  // Only the panel in front takes clicks.
  const events = useTransform([reveal, leave], ([r, l]) => (r > 0.5 && l < 0.5 ? "auto" : "none"));

  return (
    <motion.div
      style={{ clipPath: clip, scale: panelScale, zIndex: i + 1, pointerEvents: events }}
      className="absolute inset-0 overflow-hidden bg-void will-change-transform"
    >
      <Link href={`/projects/${p.slug}`} className="group absolute inset-0 block">
        <motion.div style={{ scale: mediaScale }} className="absolute inset-0">
          {p.video ? (
            <LazyVideo className="h-full w-full" src={p.video} srcSmall={p.videoSmall} poster={p.poster} posterUnoptimized={p.posterRaw} />
          ) : (
            <Image src={p.poster ?? p.cover} alt="" fill sizes="100vw" className="object-cover" />
          )}
        </motion.div>
        {p.mediaClear ? (
          // Only shade the bottom, behind the text, so the clip keeps its own brightness
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void/90 to-transparent" />
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-void via-void/35 to-void/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-void/75 via-void/10 to-transparent transition-opacity duration-700 group-hover:opacity-70" />
          </>
        )}

        <div className="relative flex h-full flex-col justify-between px-6 pb-20 pt-24 md:px-12 md:pb-24 md:pt-28">
          <div className="flex items-start justify-between font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60">
            <span>{String(i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <span>{p.kicker}</span>
          </div>
          <motion.div style={{ opacity: textO, y: textY }} className="grid items-end gap-6 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-7">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: p.accent }}>
                {p.client ? `${p.client} · ` : ""}{p.year}
              </p>
              <h2 className="flex font-display text-[clamp(3rem,10vw,9.5rem)] font-normal leading-[0.85] text-stone"><ProjectTitle project={p} className={p.wordmark === "penumbra" ? "-mt-[0.14em]" : ""} sizes="(min-width: 768px) 55vw, 90vw" /></h2>
            </div>
            <div className="md:col-span-5">
              <p className="max-w-md text-base leading-relaxed text-bone/80 md:text-lg">{p.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {p.role.map((r) => (
                  <li key={r} className="rounded-full border border-white/15 bg-void/40 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-bone/75 backdrop-blur">{r}</li>
                ))}
              </ul>
              {/* A real button so it's obvious the whole panel opens the project */}
              <span className="mt-8 inline-flex items-center gap-4 rounded-full border border-bone/40 bg-void/50 py-2 pl-6 pr-2 font-mono text-[11px] uppercase tracking-[0.3em] text-stone backdrop-blur transition-colors duration-500 group-hover:border-bone group-hover:bg-bone group-hover:text-void">
                View project
                <span className="flex h-9 w-9 items-center justify-center rounded-full text-void transition-transform duration-500 ease-out-expo group-hover:translate-x-1" style={{ background: p.accent }}><Icon name="right" className="h-4 w-4" strokeWidth={1.75} /></span>
              </span>
            </div>
          </motion.div>
        </div>
      </Link>
      <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-void" />
    </motion.div>
  );
}
