"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import SocialPill from "@/components/SocialPill";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";

// The SN mark links home, so the nav only needs the channels (SocialPill). The
// projects page is hidden for now: all five projects are on the home page.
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

        <SocialPill />
      </motion.nav>
    </header>
  );
}
