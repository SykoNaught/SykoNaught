import { socials } from "@/lib/projects";
import Link from "next/link";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";

export default function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden bg-void">
      <div className="relative mx-auto max-w-[1600px] px-6 pb-10 pt-16 md:px-10 md:pt-24">
        <div className="flex flex-col gap-6 border-t border-white/10 pt-8 font-mono text-[11px] uppercase tracking-[0.25em] text-smoke md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-4">
            <Link href="/" aria-label="SykoNaught home" className="group flex items-center gap-4 text-stone transition-colors hover:text-blood">
              <Logo animated className="h-7 w-7" />
              <span className="font-display text-lg normal-case tracking-wide">SykoNaught</span>
            </Link>
            <span>&copy; {new Date().getFullYear()}</span>
          </p>
          <ul className="flex gap-8">
            {socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 transition-colors hover:text-stone">{s.label}<Icon name="external" className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px" /></a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
