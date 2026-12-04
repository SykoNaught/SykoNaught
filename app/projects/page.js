import WorkGrid from "@/components/WorkGrid";
import Reveal from "@/components/Reveal";
import { projects, allTags } from "@/lib/projects";

export const metadata = {
  title: "Projects",
  description: "Identities, websites, games and audio-visual experiments by SykoNaught.",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 pb-16 pt-40 md:px-10 md:pt-56">
      <Reveal>
        <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.35em] text-ember">Index · {projects.length} projects</p>
        <h1 className="mb-20 font-fell text-[clamp(3.6rem,11vw,11rem)] font-normal leading-[0.9]">
          Projects
        </h1>
      </Reveal>
      <WorkGrid projects={projects} tags={allTags} />
    </div>
  );
}
