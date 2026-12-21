import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import ParallaxImage from "@/components/ParallaxImage";
import LazyVideo from "@/components/LazyVideo";
import { projects, getProject, nextProject } from "@/lib/projects";
import ProjectTitle from "@/components/ProjectTitle";
import Gallery from "@/components/Gallery";
import Icon from "@/components/Icon";
import { SITE, PERSON_ID, pageMeta, JsonLd, jsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMeta({
    title: p.title,
    description: p.description ?? p.summary,
    path: `/projects/${p.slug}`,
    type: "article",
    // Branded share card drawn by ./opengraph-image.js
    image: { url: `/projects/${p.slug}/opengraph-image`, width: 1200, height: 630, alt: `${p.title}: ${p.kicker}, by SykoNaught` },
  });
}

// Structured data: the project as a CreativeWork, plus breadcrumbs. Client work
// for Vast Games is credited to the studio, with SykoNaught as a contributor.
function projectLd(p) {
  const url = `${SITE}/projects/${p.slug}`;
  const studio = p.client ? { "@type": "Organization", name: p.client, url: "https://vastgamesstudio.com" } : null;
  return jsonLd([
    {
      "@type": p.slug === "sykonova" ? "VideoGame" : "CreativeWork",
      "@id": `${url}#work`,
      name: p.title,
      headline: p.title,
      description: p.description ?? p.summary,
      abstract: p.summary,
      url,
      image: [`${SITE}${p.cover}`, ...p.gallery.filter((g) => !g.note).slice(0, 4).map((g) => `${SITE}${g.src}`)],
      dateCreated: p.year,
      genre: p.kicker,
      keywords: [...p.tags, ...p.role].join(", "),
      inLanguage: "en",
      sameAs: p.links.map((l) => l.href),
      ...(studio ? { creator: studio, contributor: { "@id": PERSON_ID } } : { creator: { "@id": PERSON_ID } }),
      isPartOf: { "@id": `${SITE}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: p.title, item: url },
      ],
    },
  ]);
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const next = nextProject(slug);

  return (
    <article>
      <JsonLd data={projectLd(p)} />
      <header className="relative h-[100svh] min-h-[640px] overflow-hidden">
        {p.video ? (
          <LazyVideo className="!absolute inset-0 h-full w-full" src={p.video} srcSmall={p.videoSmall} poster={p.poster} posterUnoptimized={p.posterRaw} priority />
        ) : (
          <div className="absolute inset-0"><ParallaxImage src={p.poster ?? p.cover} alt="" className="h-full w-full" amount={8} priority /></div>
        )}
        {p.mediaClear ? (
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void to-transparent" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-void/60" />
        )}
        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-6 pb-14 md:px-10 md:pb-20">
          <Reveal>
            <Link href="/" className="group inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60 transition-colors hover:text-stone"><Icon name="left" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />Home</Link>
            <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.35em]" style={{ color: p.accent }}>
              {p.kicker}{p.client ? ` · ${p.client}` : ""}
            </p>
            <h1 className="mt-4 flex text-[clamp(4rem,14vw,14rem)] font-display font-normal leading-[0.82] tracking-normal text-stone"><ProjectTitle project={p} height="0.72em" className={p.wordmark === "penumbra" ? "-mt-[0.14em]" : ""} sizes="90vw" priority /></h1>
          </Reveal>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1600px] gap-16 px-6 py-24 md:grid-cols-12 md:px-10 md:py-36">
        <Reveal className="space-y-8 md:col-span-4">
          <Meta label="Year" value={p.year} />
          <Meta label="Role" value={p.role.join(" · ")} />
          {p.client && <Meta label="With" value={p.client} />}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-smoke">Visit</p>
            <ul className="mt-3 space-y-2">
              {p.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-lg text-stone underline decoration-white/20 underline-offset-4 transition-colors hover:decoration-ember">
                    {l.label}<Icon name="external" className="h-4 w-4 text-bone/60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <div className="space-y-8 md:col-span-8">
          <Reveal>
            <p className="text-[clamp(1.6rem,3vw,2.6rem)] font-medium leading-[1.15] tracking-tight">{p.summary}</p>
          </Reveal>
          {p.body.map((para, i) => (
            <Reveal key={i} delay={0.05 * i}>
              <p className="max-w-2xl text-lg leading-relaxed text-bone/65">{para}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {p.gallery.length > 0 && <Gallery items={p.gallery} accent={p.accent} title={p.title} />}

      {/* Next project: a full-width card with a real button, so it reads as a link */}
      <div className="mx-auto mt-32 max-w-[1600px] px-6 md:px-10">
        <Link href={`/projects/${next.slug}`} className="group relative block h-[60svh] min-h-[420px] overflow-hidden rounded-sm border border-white/10 transition-colors duration-500 hover:border-white/30">
          <Image src={next.cover} alt="" fill sizes="100vw" unoptimized={next.coverRaw} className="object-cover opacity-50 transition-all duration-[1.4s] ease-out-expo group-hover:scale-105 group-hover:opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-void/70" />
          <div className="relative flex h-full flex-col justify-between p-6 md:p-12">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.35em] text-bone/70">
              <span className="font-fell text-2xl normal-case tracking-normal text-stone md:text-3xl">Next project</span>
              <span style={{ color: next.accent }}>{next.kicker}</span>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-8">
              <p className="flex text-[clamp(3rem,9vw,9rem)] font-display font-normal leading-[0.85] tracking-normal text-stone">
                <ProjectTitle project={next} height="0.72em" sizes="70vw" />
              </p>
              <span className="inline-flex items-center gap-4 rounded-full border border-bone/40 bg-void/50 py-2 pl-6 pr-2 font-mono text-[11px] uppercase tracking-[0.3em] text-stone backdrop-blur transition-colors duration-500 group-hover:border-bone group-hover:bg-bone group-hover:text-void">
                View project
                <span className="flex h-9 w-9 items-center justify-center rounded-full text-void transition-transform duration-500 ease-out-expo group-hover:translate-x-1" style={{ background: next.accent }}><Icon name="right" className="h-4 w-4" strokeWidth={1.75} /></span>
              </span>
            </div>
          </div>
        </Link>
        {/* A way home from the bottom, so nobody has to scroll back up */}
        <Link href="/" className="group mt-8 inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/60 transition-colors hover:text-stone"><Icon name="left" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />Home</Link>
      </div>
    </article>
  );
}

function Meta({ label, value }) {
  return (
    <div className="border-t border-white/10 pt-4">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-smoke">{label}</p>
      <p className="mt-2 text-lg text-stone">{value}</p>
    </div>
  );
}
