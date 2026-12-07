// Draws the hero embers off the main thread, so the page stays responsive
// while they run. The page sends sizes, the wordmark's collision map and its
// scroll offset; see lib/embers.js for the simulation itself.
import { createEmbers } from "../lib/embers";

let e = null;
self.onmessage = ({ data: m }) => {
  if (m.type === "init") {
    e = createEmbers({ back: m.back, front: m.front, count: m.count, makeCanvas: (w, h) => new OffscreenCanvas(w, h) });
    e.resize(m.w, m.h, m.dpr);
  } else if (!e) return;
  else if (m.type === "resize") e.resize(m.w, m.h, m.dpr);
  else if (m.type === "mask") e.setMask(m.mask);
  else if (m.type === "offset") e.setOffset(m.x, m.y);
  else if (m.type === "start") e.start();
  else if (m.type === "stop") e.stop();
};
