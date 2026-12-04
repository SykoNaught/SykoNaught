"use client";
import { useEffect } from "react";

// Eases mouse-wheel scrolling so the whole page glides the way the pinned
// sections do. Each wheel step sets a target and the page eases toward it,
// so it settles quickly and never drifts on (not slippery). Only the mouse
// wheel (and trackpad) is touched: touch screens, keyboard and the
// scrollbar all stay native. No library needed.
const LERP = 0.14; // share of the remaining distance covered each frame

export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let target = window.scrollY;
    let current = window.scrollY;
    let raf = 0;
    let running = false;

    const max = () => root.scrollHeight - window.innerHeight;

    const tick = () => {
      current += (target - current) * LERP;
      if (Math.abs(target - current) < 0.5) {
        current = target;
        running = false;
      }
      window.scrollTo({ top: current, behavior: "instant" });
      if (running) raf = requestAnimationFrame(tick);
    };

    // Let elements that scroll on their own (menus, code blocks) keep the wheel
    const scrollsItself = (el) => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight) return true;
      }
      return false;
    };

    const onWheel = (e) => {
      // The image viewer is open: it handles the wheel itself (zoom)
      if (document.documentElement.hasAttribute("data-lightbox")) return;
      if (e.ctrlKey || e.defaultPrevented || scrollsItself(e.target)) return;
      e.preventDefault();
      const lineScale = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
      if (!running) current = window.scrollY;
      target = Math.max(0, Math.min(max(), target + e.deltaY * lineScale));
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    // Keyboard, scrollbar or a link moved the page: pick up from there
    const onScroll = () => {
      if (!running) target = current = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}
