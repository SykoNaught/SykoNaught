import { Metal_Mania, Inter_Tight, JetBrains_Mono, Cormorant_Garamond, Orbitron, Syncopate, IM_Fell_English_SC } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";

const metal = Metal_Mania({ weight: "400", subsets: ["latin"], variable: "--font-metal", display: "swap" });
const body = Inter_Tight({ subsets: ["latin"], variable: "--font-body", display: "swap" });
// Secondary headings and accents
const fell = IM_Fell_English_SC({ weight: "400", subsets: ["latin"], variable: "--font-fell", display: "swap" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });
// Penumbra's own wordmark font, used only for its name
// SykoNova's wordmark font, used only for its name
const sykonova = Orbitron({ weight: "500", subsets: ["latin"], variable: "--font-sykonova", display: "swap" });
// Galaxy Planner's wordmark font, used only for its name
const galaxy = Syncopate({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-galaxy", display: "swap" });
const penumbra = Cormorant_Garamond({ weight: "300", subsets: ["latin"], variable: "--font-penumbra", display: "swap" });

export const metadata = {
  metadataBase: new URL("https://sykonaught.com"),
  title: { default: "SykoNaught · Brand, marketing & web", template: "%s · SykoNaught" },
  description:
    "SykoNaught: brand, marketing and web for games and the studios behind them, plus experiments in games, real-time visuals and AI.",
  openGraph: { type: "website", siteName: "SykoNaught", url: "https://sykonaught.com" },
  twitter: { card: "summary_large_image", creator: "@sykonaught_x" },
  icons: { icon: "/favicon.png" },
};

export const viewport = { themeColor: "#070707" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${metal.variable} ${body.variable} ${code.variable} ${penumbra.variable} ${sykonova.variable} ${galaxy.variable} ${fell.variable}`}>
      <body className="min-h-dvh bg-void text-stone">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-bone focus:px-4 focus:py-2 focus:text-void">
          Skip to content
        </a>
        <SmoothScroll />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
