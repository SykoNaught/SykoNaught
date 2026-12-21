"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";

// Full-screen viewer for a project's gallery. No library: pointer events
// handle pinch zoom, double-tap zoom, panning and swiping on phones, and the
// mouse wheel, click-to-zoom, drag and arrow keys on desktop. Images are the
// original files (plain <img>, never re-encoded). Clips play as they are.
const MAX = 5; // furthest zoom
const TAP_ZOOM = 2.5; // zoom for a double tap or a click

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export default function Lightbox({ items, index, onIndex, onClose }) {
  const n = items.length;
  const stage = useRef(null);
  const imgs = useRef({});
  const closeBtn = useRef(null);
  const [view, setView] = useState({ s: 1, x: 0, y: 0 }); // zoom of the current image
  const [drag, setDrag] = useState(0); // horizontal swipe offset (px)
  const [dragY, setDragY] = useState(0); // swipe down to close
  const [animate, setAnimate] = useState(false);
  const [ui, setUi] = useState(true);
  const g = useRef({ pts: new Map(), lastTap: 0, lastTapPt: null, moved: false });
  const viewRef = useRef(view);
  viewRef.current = view;

  // Lock the page behind and let the smooth scroller know to stand down
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    const focused = document.activeElement;
    root.style.overflow = "hidden";
    root.setAttribute("data-lightbox", "");
    closeBtn.current?.focus();
    return () => {
      root.style.overflow = prev;
      root.removeAttribute("data-lightbox");
      focused?.focus?.();
    };
  }, []);

  // New image: start un-zoomed
  useEffect(() => {
    setView({ s: 1, x: 0, y: 0 });
    setDrag(0);
    setDragY(0);
  }, [index]);

  const go = useCallback(
    (d) => {
      const next = index + d;
      setAnimate(true);
      if (next < 0 || next >= n) {
        setDrag(0);
        return;
      }
      onIndex(next);
    },
    [index, n, onIndex]
  );

  // Size of the current image as fitted on screen, for keeping pans in bounds
  const fitted = () => {
    const el = imgs.current[index];
    const box = stage.current?.getBoundingClientRect();
    if (!el || !box) return { w: 0, h: 0, box };
    return { w: el.offsetWidth, h: el.offsetHeight, box };
  };

  const bound = useCallback(
    (v) => {
      const { w, h, box } = fitted();
      if (!box) return v;
      const mx = Math.max(0, (w * v.s - box.width) / 2);
      const my = Math.max(0, (h * v.s - box.height) / 2);
      return { s: v.s, x: clamp(v.x, -mx, mx), y: clamp(v.y, -my, my) };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index]
  );

  // Zoom to scale s, keeping the screen point (px, py) under the finger/cursor
  const zoomAt = useCallback(
    (s, px, py, from = viewRef.current) => {
      const box = stage.current.getBoundingClientRect();
      const cx = px - box.left - box.width / 2;
      const cy = py - box.top - box.height / 2;
      const ns = clamp(s, 1, MAX);
      const k = ns / from.s;
      const nv = ns === 1 ? { s: 1, x: 0, y: 0 } : { s: ns, x: cx - (cx - from.x) * k, y: cy - (cy - from.y) * k };
      return bound(nv);
    },
    [bound]
  );

  const isVideo = !!items[index]?.video;

  // Keys: arrows move, Esc closes, +/- zoom, 0 resets
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (!isVideo && (e.key === "+" || e.key === "=")) {
        const b = stage.current.getBoundingClientRect();
        setAnimate(true);
        setView((v) => zoomAt(v.s * 1.5, b.left + b.width / 2, b.top + b.height / 2, v));
      } else if (!isVideo && (e.key === "-" || e.key === "_")) {
        const b = stage.current.getBoundingClientRect();
        setAnimate(true);
        setView((v) => zoomAt(v.s / 1.5, b.left + b.width / 2, b.top + b.height / 2, v));
      } else if (e.key === "0") setView({ s: 1, x: 0, y: 0 });
      else if (e.key === "Tab") {
        // keep focus inside the viewer
        const f = stage.current?.closest("[role=dialog]")?.querySelectorAll("button");
        if (!f?.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose, zoomAt, isVideo]);

  // Mouse wheel / trackpad pinch: zoom at the cursor
  useEffect(() => {
    const el = stage.current;
    const onWheel = (e) => {
      e.preventDefault();
      if (isVideo) return;
      const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025));
      setAnimate(false);
      setView((v) => zoomAt(v.s * f, e.clientX, e.clientY, v));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, isVideo]);

  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest("button")) return;
    stage.current.setPointerCapture?.(e.pointerId);
    const st = g.current;
    st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setAnimate(false);
    if (st.pts.size === 1) {
      st.start = { x: e.clientX, y: e.clientY, t: performance.now() };
      st.startView = viewRef.current;
      st.moved = false;
      st.mode = null;
    } else if (st.pts.size === 2) {
      const [a, b] = [...st.pts.values()];
      st.pinch = { d: dist(a, b), m: mid(a, b), view: viewRef.current };
      st.mode = "pinch";
      st.moved = true;
      setDrag(0);
      setDragY(0);
    }
  };

  const onMove = (e) => {
    const st = g.current;
    if (!st.pts.has(e.pointerId)) return;
    st.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (st.mode === "pinch" && st.pts.size >= 2 && !isVideo) {
      const [a, b] = [...st.pts.values()];
      const m = mid(a, b);
      const p = st.pinch;
      const zoomed = zoomAt(p.view.s * (dist(a, b) / p.d), p.m.x, p.m.y, p.view);
      setView(bound({ s: zoomed.s, x: zoomed.x + (m.x - p.m.x), y: zoomed.y + (m.y - p.m.y) }));
      return;
    }
    if (st.pts.size !== 1 || !st.start) return;
    const dx = e.clientX - st.start.x;
    const dy = e.clientY - st.start.y;
    if (!st.moved && Math.hypot(dx, dy) > 6) st.moved = true;
    if (!st.moved) return;
    if (st.startView.s > 1.01) {
      st.mode = "pan";
      setView(bound({ s: st.startView.s, x: st.startView.x + dx, y: st.startView.y + dy }));
    } else {
      if (!st.mode) st.mode = Math.abs(dx) >= Math.abs(dy) ? "swipe" : "down";
      if (st.mode === "swipe") {
        const edge = (index === 0 && dx > 0) || (index === n - 1 && dx < 0);
        setDrag(edge ? dx * 0.3 : dx);
      } else if (st.mode === "down") setDragY(Math.max(0, dy));
    }
  };

  const onUp = (e) => {
    const st = g.current;
    if (!st.pts.has(e.pointerId)) return;
    st.pts.delete(e.pointerId);
    if (st.pts.size === 1 && st.mode === "pinch") {
      // one finger lifted: carry on panning with the other
      const [p] = [...st.pts.values()];
      st.start = { ...p, t: performance.now() };
      st.startView = viewRef.current;
      st.mode = "pan";
      return;
    }
    if (st.pts.size > 0) return;
    const now = performance.now();
    setAnimate(true);
    if (st.mode === "swipe") {
      const dx = e.clientX - st.start.x;
      const v = dx / Math.max(1, now - st.start.t);
      const w = stage.current.offsetWidth;
      if (dx < -w * 0.18 || v < -0.5) go(1);
      else if (dx > w * 0.18 || v > 0.5) go(-1);
      else setDrag(0);
    } else if (st.mode === "down") {
      if (e.clientY - st.start.y > 120) onClose();
      else setDragY(0);
    } else if (st.mode === "pinch" || st.mode === "pan") {
      if (viewRef.current.s < 1.05) setView({ s: 1, x: 0, y: 0 });
    } else if (!st.moved && !isVideo) {
      // A tap or click. Touch: double tap zooms. Mouse: a single click zooms.
      const pt = { x: e.clientX, y: e.clientY };
      const dbl = now - st.lastTap < 300 && st.lastTapPt && dist(pt, st.lastTapPt) < 30;
      if (e.pointerType === "mouse" || dbl) {
        const v = viewRef.current;
        setView(v.s > 1.01 ? { s: 1, x: 0, y: 0 } : zoomAt(TAP_ZOOM, pt.x, pt.y, v));
        st.lastTap = 0;
      } else {
        st.lastTap = now;
        st.lastTapPt = pt;
        // A single tap on the dark area toggles the bars
        const tapped = st.lastTap;
        setTimeout(() => {
          if (g.current.lastTap === tapped) setUi((u) => !u);
        }, 310);
      }
    }
    st.mode = null;
    st.start = null;
  };

  const zoomed = view.s > 1.01;
  const ease = "transform 380ms cubic-bezier(0.16,1,0.3,1)";
  const item = items[index];

  // Rendered into <body> so no parent stacking context (transforms on the
  // page sections) can trap it under the fixed header.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      className="fixed inset-0 z-[100] select-none bg-void/95 backdrop-blur-sm"
      style={{ opacity: 1 - Math.min(dragY / 400, 0.6), animation: "lb-in 300ms ease-out" }}
    >
      <div
        ref={stage}
        className={`absolute inset-0 overflow-hidden ${isVideo ? "" : zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
        style={{ touchAction: "none" }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div
          className="flex h-full"
          style={{
            transform: `translate3d(calc(${-index * 100}% + ${drag}px), ${dragY}px, 0)`,
            transition: animate ? ease : "none",
          }}
        >
          {items.map((it, i) => (
            <div key={it.src + i} className="flex h-full w-full shrink-0 items-center justify-center px-3 py-16 md:px-24 md:py-20">
              {Math.abs(i - index) <= 1 &&
                (it.video ? (
                  <video
                    src={it.video}
                    poster={it.src}
                    className="max-h-full max-w-full rounded-sm"
                    autoPlay={i === index}
                    muted
                    loop
                    playsInline
                    aria-label={it.alt}
                  />
                ) : (
                  <div
                    style={
                      i === index
                        ? { transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`, transition: animate ? ease : "none" }
                        : undefined
                    }
                    className="flex h-full w-full items-center justify-center will-change-transform"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- the original file, untouched */}
                    <img
                      ref={(el) => (imgs.current[i] = el)}
                      src={it.src}
                      alt={it.alt}
                      draggable={false}
                      decoding="async"
                      className="max-h-full max-w-full rounded-sm object-contain shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
                    />
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bars */}
      <div className={`pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 py-4 font-mono text-[11px] uppercase tracking-[0.3em] text-bone/70 transition-opacity duration-300 md:px-8 md:py-6 ${ui ? "opacity-100" : "opacity-0"}`}>
        <span>
          {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-void/60 text-stone transition-colors hover:border-bone hover:bg-bone hover:text-void"
          aria-label="Close"
        >
          <Icon name="close" className="h-[18px] w-[18px]" />
        </button>
      </div>
      {n > 1 && (
        <>
          <Arrow dir={-1} disabled={index === 0} onClick={() => go(-1)} show={ui} />
          <Arrow dir={1} disabled={index === n - 1} onClick={() => go(1)} show={ui} />
        </>
      )}
      <p className={`pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-5 text-center text-sm text-bone/60 transition-opacity duration-300 md:pb-7 ${ui && !zoomed ? "opacity-100" : "opacity-0"}`}>
        {item?.alt}
      </p>
    </div>,
    document.body
  );
}

function Arrow({ dir, disabled, onClick, show }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir < 0 ? "Previous image" : "Next image"}
      className={`absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-void/60 text-stone transition-all hover:border-bone hover:bg-bone hover:text-void disabled:pointer-events-none disabled:opacity-0 md:flex ${dir < 0 ? "left-6" : "right-6"} ${show ? "opacity-100" : "opacity-0"}`}
    >
      <Icon name={dir < 0 ? "left" : "right"} className="h-[18px] w-[18px]" />
    </button>
  );
}
