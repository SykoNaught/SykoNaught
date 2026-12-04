import { projects } from "@/lib/projects";
import { SITE } from "@/lib/seo";

// Every page, with its main images so they can show up in image search.
export default function sitemap() {
  const now = new Date();
  return [
    { url: SITE, lastModified: now, changeFrequency: "monthly", priority: 1, images: projects.filter((p) => p.featured).map((p) => `${SITE}${p.cover}`) },
    { url: `${SITE}/projects`, lastModified: now, changeFrequency: "monthly", priority: 0.9, images: projects.map((p) => `${SITE}${p.cover}`) },
    ...projects.map((p) => ({
      url: `${SITE}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.8,
      images: [p.cover, ...p.gallery.map((g) => g.src)].filter((v, i, a) => a.indexOf(v) === i).map((src) => `${SITE}${src}`),
    })),
  ];
}
