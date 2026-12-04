import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <section className="flex min-h-[90svh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-[11px] uppercase tracking-[0.4em] text-smoke">404</p>
      <h1 className="mt-6 text-[clamp(4rem,14vw,12rem)] font-display font-normal leading-none tracking-normal">
        Lost <span className="text-blood">in the dark.</span>
      </h1>
      <p className="mt-6 max-w-md text-lg text-bone/60">This page doesn't exist anymore. Most of what used to be here was crypto anyway.</p>
      <Link href="/" className="mt-12 font-mono text-[11px] uppercase tracking-[0.3em] text-stone underline decoration-ember underline-offset-8">Back to the start</Link>
    </section>
  );
}
