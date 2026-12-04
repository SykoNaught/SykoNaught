import { projects } from "@/lib/projects";

export default function sitemap() {
  const base = "https://sykonaught.com";
  return [
    { url: base, priority: 1 },
    { url: `${base}/projects`, priority: 0.9 },
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, priority: 0.8 })),
  ];
}
