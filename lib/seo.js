// Shared SEO pieces: the site's address, the person behind it, and helpers that
// build each page's Open Graph / Twitter cards and structured data (JSON-LD).
import { socials } from "@/lib/projects";

export const SITE = "https://sykonaught.com";
export const SITE_NAME = "SykoNaught";
export const SITE_DESCRIPTION =
  "SykoNaught: brand, marketing and web for games and the studios behind them, plus solo games, tools, living visuals and a growing body of unique and custom AI projects.";

const OG_DEFAULT = { url: "/opengraph-image", width: 1200, height: 630, alt: "SykoNaught: game dev, marketing and web" };

// Page-level metadata. Next.js replaces (not merges) openGraph/twitter per page,
// so every page gets the full set here.
export function pageMeta({ title, description = SITE_DESCRIPTION, path = "/", image, type = "website" }) {
  const images = [image ?? OG_DEFAULT];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title: title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Brand, marketing & web`,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      site: "@sykonaught_x",
      creator: "@sykonaught_x",
      title: title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Brand, marketing & web`,
      description,
      images: images.map((i) => i.url),
    },
  };
}

// The person behind the site, referenced by @id from every project.
export const PERSON_ID = `${SITE}/#sykonaught`;
export const personLd = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: SITE_NAME,
  url: SITE,
  description: "Brand, marketing and web for games and the studios behind them.",
  knowsAbout: ["Branding", "Marketing", "Web design", "Web development", "Game development", "Real-time visuals", "Machine learning"],
  worksFor: { "@type": "Organization", name: "Vast Games", url: "https://vastgamesstudio.com" },
  sameAs: socials.map((s) => s.href),
};

export const websiteLd = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: SITE,
  name: SITE_NAME,
  description: SITE_DESCRIPTION,
  publisher: { "@id": PERSON_ID },
  inLanguage: "en",
};

export const jsonLd = (graph) => ({ "@context": "https://schema.org", "@graph": Array.isArray(graph) ? graph : [graph] });

// Renders structured data. Escapes "<" so the JSON can't close the script tag.
export function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
