"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

// The SN mark links home, so the nav only needs Projects plus the channels
const links = [
  // The projects page is hidden for now: all five projects are on the home page.
  { href: "https://www.youtube.com/@sykonaught", label: "YouTube", external: true },
  { href: "https://www.tiktok.com/@sykonaught", label: "TikTok", external: true },
  { href: "https://x.com/sykonaught_x", label: "X", external: true },
];

export default function Nav() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 300 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo ${hidden ? "-translate-y-full" : ""} ${
        scrolled ? "bg-gradient-to-b from-void/80 to-transparent backdrop-blur-[2px]" : ""
      }`}
    >
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: path === "/" ? 0.7 : 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-6 md:px-10"
        aria-label="Main"
      >
        <Link href="/" className="group relative z-50 block text-stone transition-colors hover:text-blood" aria-label="SykoNaught home">
          <Logo animated className="h-9 w-9" />
        </Link>

        {/* Few enough links to fit on every screen: no menu button needed */}
        <ul className="flex items-center gap-4 sm:gap-6 md:gap-10">
          {links.map((l, i) => {
            const active = !l.external && (path === l.href || path.startsWith(l.href + "/"));
            return (
              <li key={l.href} className={`flex items-center ${i > 0 && l.external && !links[i - 1]?.external ? "border-l border-white/15 pl-4 sm:pl-6 md:pl-10" : ""}`}>
                <Link
                  href={l.href}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`group relative whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.3em] transition-colors hover:text-stone md:text-[11px] ${l.external ? "text-bone/45" : "text-bone/70"}`}
                >
                  <span className={active ? "text-stone" : ""}>{l.label}{l.external ? " \u2197" : ""}</span>
                  <span className={`absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-ember transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </motion.nav>
    </header>
  );
}
