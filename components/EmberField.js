"use client";
import { useEffect, useRef } from "react";
import { createEmbers } from "@/lib/embers";

// The arrival visual: embers and smoke rising from a low fire glow, drifting
// through a flow field, pushed by a wind that wanders. Canvas 2D, no libraries.
// It fades in from black and pauses when off-screen or in a hidden tab.
// The drawing runs in a background worker where the browser allows it
// (components/embers.worker.js), so the page itself stays free; otherwise it
// runs here, exactly the same. The simulation lives in lib/embers.js.
export default function EmberField({ className = "", obstacle }) {
  const ref = useRef(null);
  const frontRef = useRef(null); // embers draw here, above the page text

  useEffect(() => {
    const canvas = ref.current;
    const front = frontRef.current;
    const small = window.matchMedia("(max-width: 768px)").matches;
    // Start lighter on phones and low-end machines, then adapt to real frame times.
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    const COUNT = small ? 585 : weak ? 875 : 1500;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      return { w: r.width, h: r.height, dpr: Math.min(window.devicePixelRatio || 1, 1.5) };
    };

    // One engine per canvas. A canvas can only be handed to a worker once, so
    // it is kept on the element and reused if React mounts this again.
    let api = canvas._embers;
    if (api) clearTimeout(api.dispose);
    else {
      const s = size();
      if (canvas.transferControlToOffscreen && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined") {
        const worker = new Worker(new URL("./embers.worker.js", import.meta.url), { type: "module" });
        const back = canvas.transferControlToOffscreen(), fr = front.transferControlToOffscreen();
        worker.postMessage({ type: "init", back, front: fr, count: COUNT, ...s }, [back, fr]);
        api = {
          resize: (v) => worker.postMessage({ type: "resize", ...v }),
          setMask: (m) => worker.postMessage({ type: "mask", mask: m }),
          setOffset: (x, y) => worker.postMessage({ type: "offset", x, y }),
          start: () => worker.postMessage({ type: "start" }),
          stop: () => worker.postMessage({ type: "stop" }),
          end: () => worker.terminate(),
        };
      } else {
        const e = createEmbers({ back: canvas, front, count: COUNT, makeCanvas: (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h }) });
        e.resize(s.w, s.h, s.dpr);
        api = { ...e, resize: (v) => e.resize(v.w, v.h, v.dpr), end: () => e.stop() };
      }
      canvas._embers = api;
    }

    // Collision map for the text the embers bump into (the hero wordmark).
    // Each letter is drawn into a small offscreen mask, half resolution, in the
    // text's own coordinates; on scroll only the text's offset is sent, so the
    // map follows the scroll lift without being rebuilt.
    const MS = 0.5;
    let el = null, base = null;
    const buildMask = () => {
      el = obstacle ? document.querySelector(obstacle) : null;
      if (!el) { api.setMask(null); return; }
      const spans = [...el.querySelectorAll("span")];
      if (!spans.length) return;
      const cs = getComputedStyle(spans[0]);
      const size = parseFloat(cs.fontSize);
      const lh = parseFloat(cs.lineHeight) || size;
      const er = el.getBoundingClientRect();
      const pad = size * 0.35;
      const mw = Math.ceil((er.width + pad * 2) * MS), mh = Math.ceil((er.height + pad * 2) * MS);
      const oc = document.createElement("canvas"); oc.width = mw; oc.height = mh;
      const o = oc.getContext("2d", { willReadFrequently: true });
      o.scale(MS, MS);
      o.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#fff";
      for (const sp of spans) {
        const r = sp.getBoundingClientRect();
        const m = o.measureText(sp.textContent);
        const asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
        // CSS puts half the spare line height above the font's ascent.
        const b = r.top - er.top + (lh - (asc + desc)) / 2 + asc;
        o.fillText(sp.textContent, r.left - er.left + pad, b + pad);
      }
      const d = o.getImageData(0, 0, mw, mh).data;
      const mask = new Uint8Array(mw * mh);
      for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4 + 3] > 110 ? 1 : 0;
      const cr = canvas.getBoundingClientRect();
      // Where the text sat relative to the canvas when the map was built.
      base = { x: er.left - cr.left, y: er.top - cr.top };
      api.setMask({ mask, mw, mh, mx0: base.x - pad, my0: base.y - pad });
    };

    // Follow the text as it lifts on scroll; stop colliding once it has faded.
    // Measured against the canvas, so page scroll cancels out and only the
    // text's own lift moves the map.
    let offRaf = 0;
    const sendOffset = () => {
      offRaf = 0;
      if (!el || !base) return;
      if (window.scrollY > 420) { api.setOffset(1e6, 0); return; }
      const er = el.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
      api.setOffset(er.left - cr.left - base.x, er.top - cr.top - base.y);
    };
    const onScroll = () => { if (!offRaf) offRaf = requestAnimationFrame(sendOffset); };

    // Draw only while at least one pixel of the hero is on screen and the tab is showing.
    let inView = true, booted = false;
    const sync = () => (booted && inView && !document.hidden ? api.start() : api.stop());
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
    const onVis = () => sync();

    // Build the collision map once the font is in and the letters have landed.
    let maskTimer = 0;
    const queueMask = (ms) => { clearTimeout(maskTimer); maskTimer = setTimeout(() => { (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { buildMask(); sendOffset(); }); }, ms); };
    queueMask(1600);
    const onResize = () => { api.resize(size()); queueMask(250); };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    io.observe(canvas);

    // Light the fire once the page has loaded and the browser is idle, so the
    // first paint and hydration are not competing with the embers.
    let idleId = 0;
    const boot = () => { booted = true; sync(); };
    const onLoad = () => { idleId = window.requestIdleCallback ? requestIdleCallback(boot, { timeout: 1200 }) : setTimeout(boot, 200); };
    if (document.readyState === "complete") onLoad(); else window.addEventListener("load", onLoad, { once: true });

    return () => {
      api.stop(); io.disconnect();
      window.removeEventListener("load", onLoad);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      if (window.cancelIdleCallback) cancelIdleCallback(idleId);
      clearTimeout(idleId); clearTimeout(maskTimer); cancelAnimationFrame(offRaf);
      // Shut the engine down unless React mounts this straight back.
      api.dispose = setTimeout(() => { api.end(); delete canvas._embers; }, 0);
    };
  }, []);

  // Two canvases: smoke and the fire glow sit behind the page text, and the
  // embers sit in front of it, so sparks pass over the letters.
  return (
    <>
      <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />
      <canvas ref={frontRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 block h-full w-full" />
    </>
  );
}
