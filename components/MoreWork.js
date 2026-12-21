import Image from "next/image";
import Link from "next/link";
import ProjectTitle from "@/components/ProjectTitle";
import Icon from "@/components/Icon";

// The smaller projects as wide cards, side by side: the project's art with its
// wordmark over a dark fade, then what it is and the year.
export default function MoreWork({ projects }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link
            href={`/projects/${p.slug}`}
            className="group relative block aspect-[16/10] overflow-hidden rounded-[4px] border border-white/[0.08] bg-[#0b0b0b] transition-colors duration-500 hover:border-white/20 focus-visible:border-white/30"
          >
            <Image src={p.cover} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" unoptimized={p.coverRaw} className="object-cover" />
            {/* Dimmed at rest; on hover the dim lifts to full colour, leaving only a
                bottom fade so the wordmark stays readable. */}
            <div className="absolute inset-0 bg-void/45 transition-opacity duration-700 ease-out-expo group-hover:opacity-0 group-focus-visible:opacity-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/25 via-45% to-transparent" />
            <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 md:inset-x-8 md:bottom-7">
              <div>
                <h3 className="text-[clamp(1.8rem,3.6vw,3.4rem)] font-display font-normal leading-none tracking-normal text-stone">
                  <ProjectTitle project={p} sizes="40vw" />
                </h3>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-smoke">{p.kicker}</p>
              </div>
              <span className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-smoke">
                {p.year}
                <Icon name="right" className="h-4 w-4 text-bone/40 transition-all duration-500 ease-out-expo group-hover:translate-x-1 group-hover:text-ember" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
