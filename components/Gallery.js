"use client";
import { useState } from "react";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import ParallaxImage from "@/components/ParallaxImage";
import LazyVideo from "@/components/LazyVideo";
import Lightbox from "@/components/Lightbox";

// A project's gallery. Every image (and the clip) opens in the full-screen viewer.
export default function Gallery({ items, accent, title }) {
  const [open, setOpen] = useState(null);
  return (
    <>
          <section className="mx-auto grid max-w-[1600px] gap-6 px-6 md:grid-cols-2 md:gap-8 md:px-10" aria-label={`${title} gallery`}>
            {items.map((g, i) => (
              <Reveal key={g.src} delay={(i % 2) * 0.08} className={g.wide || g.note ? "md:col-span-2" : ""}>
                {g.note ? (
                  // A tall screenshot beside its own explanation: one row, so no gaps around it
                  <div className="grid items-center gap-8 md:grid-cols-12 md:gap-16">
                    <div className="relative overflow-hidden rounded-sm ring-1 ring-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] md:col-span-6" style={{ aspectRatio: g.ratio }}>
                      <Image src={g.src} alt={g.alt} fill sizes="(min-width: 768px) 50vw, 100vw" unoptimized={g.raw} className="object-contain" />
                      <Open onClick={() => setOpen(i)} label={g.alt} />
                    </div>
                    <div className="md:col-span-5 md:col-start-8">
                      <p className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: accent }}>{g.note.kicker}</p>
                      <h2 className="mt-4 font-fell text-[clamp(2rem,3.4vw,3.2rem)] font-normal leading-tight text-stone">{g.note.heading}</h2>
                      {g.note.body.map((t, k) => (
                        <p key={k} className="mt-6 max-w-xl text-lg leading-relaxed text-bone/65">{t}</p>
                      ))}
                    </div>
                  </div>
                ) : g.shot ? (
                  // A website screenshot: shown whole, never cropped or drifted
                  <div className={`relative overflow-hidden rounded-sm ring-1 ring-white/10 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] ${g.ratio ? "" : "aspect-[16/10]"}`} style={g.ratio ? { aspectRatio: g.ratio } : undefined}>
                    {g.video ? (
                      <>
                        <LazyVideo className="!absolute inset-0 h-full w-full" src={g.video} srcSmall={g.videoSmall} poster={g.src} once={g.once} />
                        <span className="sr-only">{g.alt}</span>
                      </>
                    ) : (
                      <Image src={g.src} alt={g.alt} fill sizes={g.wide ? "100vw" : "50vw"} unoptimized={g.raw} className="object-cover object-top" />
                    )}
                    <Open onClick={() => setOpen(i)} label={g.alt} />
                  </div>
                ) : (
                  <div className="relative">
                    <ParallaxImage src={g.src} alt={g.alt} sizes={g.wide ? "100vw" : "50vw"} className={`rounded-sm ${g.wide ? "aspect-[16/9]" : "aspect-[4/3]"}`} amount={6} />
                    <Open onClick={() => setOpen(i)} label={g.alt} />
                  </div>
                )}
              </Reveal>
            ))}
          </section>
      {open !== null && <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

// A see-through button over an image: opens the viewer, with a small expand mark on hover
function Open({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View larger: ${label}`}
      className="group/open absolute inset-0 z-10 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
    >
      <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-void/60 text-stone opacity-0 backdrop-blur transition-opacity duration-300 group-hover/open:opacity-100 group-focus-visible/open:opacity-100 max-md:opacity-80">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M8.5 1.5h4v4M5.5 12.5h-4v-4M12.5 1.5 8 6M1.5 12.5 6 8" />
        </svg>
      </span>
    </button>
  );
}
