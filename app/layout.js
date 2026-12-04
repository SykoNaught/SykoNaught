import { Metal_Mania, Inter_Tight, JetBrains_Mono, Cormorant_Garamond, Orbitron, Syncopate, IM_Fell_English_SC } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import { SITE, SITE_NAME, SITE_DESCRIPTION, JsonLd, jsonLd, personLd, websiteLd } from "@/lib/seo";

const metal = Metal_Mania({ weight: "400", subsets: ["latin"], variable: "--font-metal", display: "swap" });
const body = Inter_Tight({ subsets: ["latin"], variable: "--font-body", display: "swap" });
// Secondary headings and accents
const fell = IM_Fell_English_SC({ weight: "400", subsets: ["latin"], variable: "--font-fell", display: "swap", preload: false });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });
// Penumbra's own wordmark font, used only for its name
// SykoNova's wordmark font, used only for its name
const sykonova = Orbitron({ weight: "500", subsets: ["latin"], variable: "--font-sykonova", display: "swap", preload: false });
// Galaxy Planner's wordmark font, used only for its name
const galaxy = Syncopate({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-galaxy", display: "swap", preload: false });
const penumbra = Cormorant_Garamond({ weight: "300", subsets: ["latin"], variable: "--font-penumbra", display: "swap", preload: false });

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${SITE_NAME} · Brand, marketing & web`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1 } },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-icon.png",
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport = { themeColor: "#070707" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${metal.variable} ${body.variable} ${code.variable} ${penumbra.variable} ${sykonova.variable} ${galaxy.variable} ${fell.variable}`}>
      <body className="min-h-dvh bg-void text-stone">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-bone focus:px-4 focus:py-2 focus:text-void">
          Skip to content
        </a>
        <JsonLd data={jsonLd([personLd, websiteLd])} />
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
