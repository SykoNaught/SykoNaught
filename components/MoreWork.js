import Link from "next/link";
import ProjectTitle from "@/components/ProjectTitle";

// A plain list of smaller projects.
export default function MoreWork({ projects }) {
  return (
    <ul className="border-t border-white/10">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link href={`/projects/${p.slug}`} className="group grid grid-cols-12 items-baseline gap-4 border-b border-white/10 py-8 transition-colors duration-500 hover:bg-white/[0.02] md:py-10">
            <span className="col-span-12 text-[clamp(1.8rem,3.4vw,3.2rem)] font-display font-normal leading-none tracking-normal text-bone/90 transition-all duration-500 ease-out-expo group-hover:translate-x-3 group-hover:text-stone md:col-span-6"><ProjectTitle project={p} sizes="40vw" /></span>
            <span className="col-span-8 font-mono text-[11px] uppercase tracking-[0.25em] text-smoke md:col-span-4">{p.kicker}</span>
            <span className="col-span-4 flex items-baseline justify-end gap-3 font-mono text-[11px] text-smoke md:col-span-2">
              {p.year}
              <span className="text-bone/40 transition-all duration-500 ease-out-expo group-hover:translate-x-1 group-hover:text-ember">&rarr;</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
