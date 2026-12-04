"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// A muted looping clip that only downloads when it's about to scroll into view,
// pauses when it leaves, and picks a lighter file on phones and slow or
// data-saving connections.
// The poster is a lazy, optimized <Image> underneath, so nothing heavy loads
// until the clip is near the screen.
// once: plays a single time each time it scrolls into view (no loop), restarting
// from the beginning when the visitor comes back to it.
export default function LazyVideo({ src, srcSmall, poster, className = "", priority = false, once = false, posterUnoptimized = false }) {
  const ref = useRef(null);
  const [source, setSource] = useState(null);
  const inView = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const c = navigator.connection;
    const slow = c && (c.saveData || ["slow-2g", "2g"].includes(c.effectiveType));
    if (slow) return; // poster only
    const light = (c && c.effectiveType === "3g") || window.matchMedia("(max-width: 768px)").matches;
    const pick = light && srcSmall ? srcSmall : src;

    // Fetch the file a little before it's on screen
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSource((s) => s ?? pick);
          if (!once) el.play?.().catch(() => {});
        } else if (!once) {
          el.pause?.();
        }
      },
      { rootMargin: "50% 0px" }
    );
    near.observe(el);
    // A play-once clip starts only when it's properly in view, and rewinds when it leaves
    const seen = once
      ? new IntersectionObserver(
          ([e]) => {
            inView.current = e.isIntersecting;
            if (e.isIntersecting) {
              setSource((s) => s ?? pick);
              el.currentTime = 0;
              el.play?.().catch(() => {});
            } else {
              el.pause?.();
              if (el.readyState > 0) el.currentTime = 0;
            }
          },
          { threshold: 0.5 }
        )
      : null;
    seen?.observe(el);
    return () => {
      near.disconnect();
      seen?.disconnect();
    };
  }, [src, srcSmall, once]);

  useEffect(() => {
    if (source && ref.current && (!once || inView.current)) ref.current.play?.().catch(() => {});
  }, [source, once]);

  return (
    <div className={`relative ${className}`}>
      {poster && <Image src={poster} alt="" fill sizes="100vw" unoptimized={posterUnoptimized} className="object-cover" priority={priority} />}
      <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      src={source ?? undefined}
      muted
      loop={!once}
      playsInline
      preload="none"
      aria-hidden="true"
      />
    </div>
  );
}
