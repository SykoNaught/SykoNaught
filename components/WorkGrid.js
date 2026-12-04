"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import ProjectTitle from "@/components/ProjectTitle";

export default function WorkGrid({ projects, tags }) {
  const [tag, setTag] = useState("All");
  const shown = tag === "All" ? projects : projects.filter((p) => p.tags.includes(tag));
  return (
    <>
      <div className="mb-16 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {["All", ...tags].map((t) => (
          <button
            key={t}
            onClick={() => setTag(t)}
            aria-pressed={tag === t}
            className={`rounded-full border px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${
              tag === t ? "border-bone bg-bone text-void" : "border-white/10 text-smoke hover:border-white/30 hover:text-stone"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <motion.ul layout className="grid gap-x-8 gap-y-24 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.8, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={i % 2 === 1 ? "md:mt-40" : ""}
            >
              <Link href={`/projects/${p.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-coal">
                  <Image src={p.cover} alt={`${p.title} cover`} fill sizes="(min-width: 768px) 50vw, 100vw" unoptimized={p.coverRaw} className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-[1.06]" />
                  <div className="absolute inset-0 bg-void/20 transition-colors duration-700 group-hover:bg-void/0" />
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-4">
                  <h2 className="text-[clamp(2rem,3.6vw,3.2rem)] font-display font-normal leading-none tracking-normal text-stone"><ProjectTitle project={p} sizes="40vw" /></h2>
                  <span className="font-mono text-[11px] text-smoke">{p.year}</span>
                </div>
                <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: p.accent }}>{p.kicker}</p>
                <p className="mt-4 max-w-lg leading-relaxed text-bone/60">{p.summary}</p>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
