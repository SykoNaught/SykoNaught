"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import SocialIcon from "@/components/SocialIcon";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

// The SN mark links home, so the nav only needs the channels. (The projects
// page is hidden for now: all five projects are on the home page.)
const links = [
  { href: "https://www.youtube.com/@sykonaught", label: "YouTube", icon: "youtube" },
  { href: "https://www.tiktok.com/@sykonaught", label: "TikTok", icon: "tiktok" },
  { href: "https://x.com/sykonaught_x", label: "X", icon: "x" },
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

        {/* The channels as one segmented pill: brand mark + name (just the
            mark on small phones). */}
        <ul className="flex items-center divide-x divide-white/10 rounded-full border border-white/15 bg-void/50 backdrop-blur">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                className="flex items-center gap-2.5 px-3.5 py-2.5 font-mono text-[10px] uppercase tracking-[0.25em] text-bone/60 transition-colors duration-300 hover:text-stone sm:px-5"
              >
                <SocialIcon name={l.icon} className="h-3.5 w-3.5" />
                {/* Negative margin cancels the letter-spacing after the last letter, so the label sits centred */}
                <span className="-mr-[0.25em] hidden sm:inline">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>      </motion.nav>
    </header>
  );
}
