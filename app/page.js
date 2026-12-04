import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Showcase from "@/components/Showcase";
import MoreWork from "@/components/MoreWork";
import Marquee from "@/components/Marquee";
import Reveal from "@/components/Reveal";
import Link from "next/link";
import { featured, more, getProject } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ path: "/" });

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Showcase projects={featured} />

      <section className="mx-auto max-w-[1600px] px-6 py-32 md:px-10 md:py-48" aria-labelledby="more-heading">
        <Reveal className="mb-14 flex items-end justify-between gap-6">
          <h2 id="more-heading" className="font-fell text-[clamp(2.6rem,6vw,5.5rem)] font-normal leading-none">
            <span className="mb-[0.12em] block text-[0.42em] leading-none text-blood">More</span>
            from the forge
          </h2>
          <Link href="/projects" className="hidden font-mono text-[11px] uppercase tracking-[0.3em] text-smoke transition-colors hover:text-stone md:block">All projects &#8599;</Link>
        </Reveal>
        <MoreWork projects={more} />
      </section>

      <Marquee items={[getProject("unfallen"), getProject("vast-games"), getProject("penumbra"), getProject("sykonova"), getProject("galaxy-planner")]} />
    </>
  );
}
