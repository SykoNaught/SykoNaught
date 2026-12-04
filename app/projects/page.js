import WorkGrid from "@/components/WorkGrid";
import Reveal from "@/components/Reveal";
import { projects, allTags } from "@/lib/projects";
import { SITE, PERSON_ID, pageMeta, JsonLd, jsonLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Projects",
  description: "Projects by SykoNaught: game and studio websites, branding, games and audio-visual experiments, including Unfallen, Vast Games, Penumbra and SykoNova.",
  path: "/projects",
});

const listLd = jsonLd({
  "@type": "CollectionPage",
  "@id": `${SITE}/projects`,
  url: `${SITE}/projects`,
  name: "Projects",
  isPartOf: { "@id": `${SITE}/#website` },
  author: { "@id": PERSON_ID },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/projects/${p.slug}`, name: p.title })),
  },
});

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 pb-16 pt-40 md:px-10 md:pt-56">
      <JsonLd data={listLd} />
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
