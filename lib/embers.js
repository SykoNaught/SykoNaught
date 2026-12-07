// The ember simulation and drawing, shared by the background worker
// (components/embers.worker.js) and the on-page fallback for browsers that
// cannot draw a canvas off the main thread. Nothing here touches the page.
//
// back:  smoke and the low fire glow (behind the page text)
// front: the embers (above the page text)
// makeCanvas(w, h): a scratch canvas for the pre-drawn sprites
export function createEmbers({ back, front, makeCanvas, count }) {
  const ctx = back.getContext("2d", { alpha: false });
  const fx = front.getContext("2d");
  const raf = (f) => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16));
  const caf = (id) => (typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : clearTimeout(id));

  let lastT = 0, slowFrames = 0, sampled = 0, lite = false;
  // Random start in the flow field, so each visit begins differently.
  let w = 0, h = 0, dpr = 1, frame = 0, running = false, t = Math.random() * 1000, fade = 0;
  // Wind: drifts toward a new random strength and direction every few seconds.
  const rw = () => (Math.random() * 2 - 1) * 0.018;
  const wind = { x: rw(), to: rw(), next: 0 };
  const P = [];
  const D = []; // streak embers queued for this frame

  // Collision map for the hero wordmark, built on the page (it needs the
  // real text) and handed over here. ox/oy follow the text's scroll lift.
  const MS = 0.5;
  let mask = null, mw = 0, mh = 0, mx0 = 0, my0 = 0, ox = 0, oy = 0;
  const solid = (x, y) => {
    const i = Math.floor((x - mx0 - ox) * MS), j = Math.floor((y - my0 - oy) * MS);
    return i >= 0 && j >= 0 && i < mw && j < mh && mask[j * mw + i] === 1;
  };

  // Pre-drawn glow sprites, one per temperature step: a small hot core in a
  // soft halo. Drawing an image per ember is far cheaper than a gradient each.
  const SPR = [
    [255, 222, 150], [255, 200, 110], [255, 165, 70], [255, 125, 45], [235, 85, 30], [190, 55, 22], [140, 35, 18],
  ].map(([r, g, b]) => {
    const c = makeCanvas(48, 48);
    const o = c.getContext("2d");
    const gr = o.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, `rgba(255,${Math.min(255, g + 25)},${Math.min(255, b + 25)},1)`);
    gr.addColorStop(0.1, `rgba(${r},${g},${b},0.95)`);
    gr.addColorStop(0.24, `rgba(${r},${Math.round(g * 0.85)},${Math.round(b * 0.8)},0.38)`);
    gr.addColorStop(0.55, `rgba(${r},${Math.round(g * 0.6)},${Math.round(b * 0.5)},0.07)`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    o.fillStyle = gr; o.fillRect(0, 0, 48, 48);
    c._c = `rgb(${r},${g},${b})`;
    return c;
  });

  const spawn = (p, initial) => {
    // Most particles are embers; some are slow, wide smoke wisps.
    p.smoke = Math.random() < 0.25;
    p.x = w * (0.5 + (Math.random() - 0.5) * (p.smoke ? 1.1 : 0.9) * (Math.random() * 0.6 + 0.4));
    p.y = initial ? Math.random() * h : h + Math.random() * 40;
    p.vx = 0;
    p.vy = -(p.smoke ? 0.3 + Math.random() * 0.4 : 0.7 + Math.random() * 1.75);
    p.life = 0;
    p.max = (p.smoke ? 500 : 320) + Math.random() * 320;
    // Depth: most embers are small and far (dim, slow), a few are close
    // (bigger, brighter, softer glow). Gives the field depth instead of a flat layer.
    const z = Math.random();
    p.z = z < 0.72 ? 0.35 + z * 0.4 : z < 0.95 ? 0.75 : 1.15;
    if (!p.smoke) p.vy *= 0.6 + p.z * 0.45;
    p.size = p.smoke ? 18 + Math.random() * 40 : (0.9 + Math.random() * 1.2) * p.z * 2;
    p.heat = Math.random();
    p.seed = Math.random() * 1000;
    // Each ember breathes at its own pace, with a rare brief flare.
    p.fq = 0.6 + Math.random() * 1.8;
    p.wob = 0.15 + Math.random() * 0.35;
    // About a third are the original style: a short bright streak, no halo.
    p.dash = !p.smoke && Math.random() < 0.35;
    // Set to 1 when it touches the wordmark, then counts down so it dies off.
    p.dim = 0;
  };

  const resize = (nw, nh, ndpr) => {
    w = nw; h = nh; dpr = ndpr;
    back.width = Math.round(w * dpr);
    back.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    front.width = back.width;
    front.height = back.height;
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#070707";
    ctx.fillRect(0, 0, w, h);
  };

  // Smooth flow field from layered trig: cheap and good enough for smoke.
  const flow = (x, y, s) => {
    const a =
      Math.sin(x * 0.0021 + t * 0.21 + s * 0.001) +
      Math.cos(y * 0.0027 - t * 0.17) +
      Math.sin((x + y) * 0.0013 + t * 0.11);
    return a * 0.9;
  };

  const step = (now) => {
    // Adaptive quality: if frames run long for a while, halve the particles
    // and skip the soft smoke sprites (the costliest part).
    if (lastT && now) {
      const dt = now - lastT;
      if (sampled < 240) { sampled++; if (dt > 24) slowFrames++; }
      if (!lite && sampled >= 90 && slowFrames / sampled > 0.4) { lite = true; P.length = Math.floor(P.length / 2); }
    }
    lastT = now || 0;
    t += 0.016;
    fade = Math.min(1, fade + 0.006);
    if (t > wind.next) { wind.to = rw(); wind.next = t + 4 + Math.random() * 6; }
    wind.x += (wind.to - wind.x) * 0.004;

    // Clear the frame fully each time, so nothing smears behind the embers.
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#070707";
    ctx.fillRect(0, 0, w, h);

    // Low fire glow below the horizon.
    const g = ctx.createRadialGradient(w / 2, h * 1.08, 0, w / 2, h * 1.08, Math.max(w, h) * 0.75);
    g.addColorStop(0, `rgba(203,42,28,${0.36 * fade})`);
    g.addColorStop(0.45, `rgba(120,22,16,${0.16 * fade})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = "lighter";
    fx.clearRect(0, 0, w, h);
    fx.globalCompositeOperation = "lighter";
    fx.lineCap = "round";
    for (const p of P) {
      p.life++;
      const ang = flow(p.x, p.y, p.seed);
      // sin is centred on zero, so the field has no lean of its own; the wind sets it.
      p.vx += Math.sin(ang * 1.7) * (p.smoke ? 0.02 : 0.035) + wind.x * (p.smoke ? 0.6 : 1);
      p.vy += Math.sin(ang) * 0.025 - (p.smoke ? 0.002 : 0.018);

      p.vx *= 0.96; p.vy *= 0.985;
      if (!p.smoke) p.x += Math.sin(p.life * 0.035 * p.fq + p.seed) * p.wob;

      // Embers bounce off the letters and slide along them; smoke drifts behind.
      if (mask && !p.smoke && solid(p.x + p.vx, p.y + p.vy)) {
        // Surface normal from the mask around the hit point.
        const hx = p.x + p.vx, hy = p.y + p.vy;
        let nx = (solid(hx - 4, hy) ? 1 : 0) - (solid(hx + 4, hy) ? 1 : 0);
        let ny = (solid(hx, hy - 4) ? 1 : 0) - (solid(hx, hy + 4) ? 1 : 0);
        if (!nx && !ny) { nx = -p.vx; ny = -p.vy; }
        const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
        const vn = p.vx * nx + p.vy * ny;
        if (vn < 0) {
          // Reflect the inward part with a little bounce, keep most of the slide.
          p.vx -= 1.35 * vn * nx; p.vy -= 1.35 * vn * ny;
          p.vx *= 0.9; p.vy *= 0.9;
        }
        if (solid(p.x, p.y)) { p.x += nx * 1.5; p.y += ny * 1.5; }
        if (!p.dim) p.dim = 1; // touched the letters: start burning out
      } else if (mask && !p.smoke && solid(p.x, p.y)) {
        p.y += 2; // started inside a letter: ease it out underneath
        if (!p.dim) p.dim = 1;
      }
      p.x += p.vx; p.y += p.vy;

      // An ember that touched the letters fades out over about a second
      // instead of lingering in the crevices.
      if (p.dim) p.dim -= 0.022;
      const k = p.life / p.max;
      if (p.dim < 0 || k >= 1 || p.y < -60 || p.x < -80 || p.x > w + 80) { spawn(p, false); continue; }
      const env = Math.sin(Math.PI * k) * fade;

      if (p.smoke) {
        if (lite) continue;
        const s = p.size * (0.6 + k * 1.6);
        const sg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, s);
        sg.addColorStop(0, `rgba(120,70,60,${0.07 * env})`);
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sg;
        ctx.fillRect(p.x - s, p.y - s, s * 2, s * 2);
      } else {
        // Cools as it rises: white-gold to orange to a dull red, then out.
        const cool = Math.min(1, k * (0.7 + p.heat * 0.5));
        const spr = SPR[Math.min(SPR.length - 1, Math.floor(cool * SPR.length))];
        // Slow, soft breathing rather than a strobe.
        const br = 0.72 + 0.28 * Math.sin(t * p.fq * 2.2 + p.seed) * Math.sin(t * p.fq * 0.9 + p.seed * 1.7);
        const a = Math.min(1, env * br * (0.7 + p.z * 0.4)) * (p.dim || 1);
        if (a < 0.02) continue;
        const s = p.size * (1 - k * 0.45);
        if (p.dash) {
          // Original style, drawn in a second pass below so the canvas is not
          // switching between images and lines for every ember.
          p._a = Math.min(1, env * (0.75 + Math.sin(t * 12 + p.seed) * 0.25) * 0.92 * (p.dim || 1));
          p._s = s; p._c = spr._c; D.push(p);
          continue;
        }
        const R = s * 4.6; // glow radius around the hot core
        fx.globalAlpha = a;
        fx.drawImage(spr, p.x - R, p.y - R, R * 2, R * 2);
        // A faint tail only when it is really moving.
        const sp = p.vx * p.vx + p.vy * p.vy;
        if (sp > 1.4 && p.z > 0.7) {
          fx.globalAlpha = a * 0.35;
          fx.strokeStyle = spr._c;
          fx.lineWidth = s * 0.7;
          fx.beginPath();
          fx.moveTo(p.x, p.y);
          fx.lineTo(p.x - p.vx * 4, p.y - p.vy * 4);
          fx.stroke();
        }
      }
    }
    // Streak embers: one stroke each, all together.
    for (const q of D) {
      fx.globalAlpha = q._a;
      fx.strokeStyle = q._c;
      fx.lineWidth = Math.max(1, q._s * 1.1);
      fx.beginPath();
      fx.moveTo(q.x, q.y);
      fx.lineTo(q.x - q.vx * 3.5, q.y - q.vy * 3.5);
      fx.stroke();
    }
    D.length = 0;
    fx.globalAlpha = 1;
    if (running) frame = raf(step);
  };

  let seeded = false;
  return {
    resize(nw, nh, ndpr) {
      resize(nw, nh, ndpr);
      if (!seeded) {
        seeded = true;
        for (let i = 0; i < count; i++) { const p = {}; spawn(p, true); p.life = Math.random() * p.max * 0.8; P.push(p); }
      }
    },
    setMask(m) { if (!m) { mask = null; return; } ({ mask, mw, mh, mx0, my0 } = m); ox = 0; oy = 0; },
    setOffset(x, y) { ox = x; oy = y; },
    start() { if (!running) { running = true; frame = raf(step); } },
    stop() { running = false; caf(frame); },
  };
}
