<script>
  import { onMount } from "svelte";
  import raw from "../../../public/constellation.svg?raw";

  // The constellation cat, drawn live from public/constellation.svg so the art stays editable.
  // Three quiet behaviours (picked from the Doop prototypes): stars drift a few pixels,
  // a few random stars twinkle at random moments, and stars near the pointer wake up on hover.
  // Without script the plain <img> below is what you see; reduced motion gets a still canvas.
  let { src } = $props();

  let box;
  let canvas;
  let fallback;

  const VIEW = 848;
  const RADIUS = 120; // pointer reach, in art units
  const DRIFT = 4; // px of float per star

  // ── Parse the SVG once ────────────────────────────────────────────────
  const paths = [...raw.matchAll(/<path d="([^"]*)"[^>]*?stroke-width="([\d.]+)"/g)].map((m) => ({
    d: m[1],
    w: Number(m[2]),
  }));
  const pairs = (d, re) => [...d.matchAll(re)].map((m) => m.slice(1).map(Number));

  const nodes = new Map();
  const node = (x, y, w) => {
    const k = `${x},${y}`;
    let n = nodes.get(k);
    if (!n) {
      n = { x, y, w, px: Math.random() * 6.283, py: Math.random() * 6.283, fx: 1 / (9 + Math.random() * 7), fy: 1 / (9 + Math.random() * 7), X: x, Y: y, hover: 0, tw: null };
      nodes.set(k, n);
    }
    return n;
  };
  const edges = [];
  const sparks = [];
  for (const { d, w } of paths) {
    if (d.includes("h10")) {
      for (const [x, y] of pairs(d, /M(\d+) (\d+)h10/g)) sparks.push({ x: x + 5, y, hover: 0, tw: null, X: x + 5, Y: y });
    } else if (d.includes("h0")) {
      for (const [x, y] of pairs(d, /M(\d+) (\d+)h0/g)) node(x, y, w).w = w;
    } else {
      for (const [x1, y1, x2, y2] of pairs(d, /M(\d+) (\d+)L(\d+) (\d+)/g)) edges.push([node(x1, y1, 1.6), node(x2, y2, 1.6)]);
    }
  }
  const stars = [...nodes.values()];
  const twinklers = [...stars, ...sparks];

  onMount(() => {
    const g = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ink = "#fff";
    // Ink on pale paper reads weaker than light on black, so light mode draws everything stronger.
    let light = false, edgeA = 0.3, starA = 0.7, edgeW = 0.7, starR = 1;
    let w = 0, h = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
    let px = -9999, py = -9999, hot = false;
    let visible = true, raf = 0, nextSpawn = 0;

    const readInk = () => {
      ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#fff";
      light = document.documentElement.getAttribute("data-mode") === "light";
      edgeA = light ? 0.55 : 0.3;
      starA = light ? 0.9 : 0.7;
      edgeW = light ? 0.95 : 0.7;
      starR = light ? 1.35 : 1;
    };
    const resize = () => {
      const r = box.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // object-fit: cover, centred
      scale = Math.max(w, h) / VIEW;
      ox = (w - VIEW * scale) / 2;
      oy = (h - VIEW * scale) / 2;
      if (reduce || !raf) draw(performance.now());
    };

    const smooth = (k) => k * k * (3 - 2 * k);
    const env = (t, now) => {
      if (!t) return 0;
      const u = (now - t.t0) / t.dur;
      if (u >= 1) return -1; // finished
      return Math.sin(Math.PI * u) ** 2;
    };

    function draw(now) {
      const t = now / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      g.lineCap = "round";
      g.strokeStyle = ink;
      g.fillStyle = ink;

      // pointer in art units
      const ax = (px - ox) / scale, ay = (py - oy) / scale;

      for (const s of stars) {
        if (reduce) { s.X = s.x; s.Y = s.y; }
        else {
          s.X = s.x + Math.sin(t * 6.283 * s.fx + s.px) * DRIFT;
          s.Y = s.y + Math.sin(t * 6.283 * s.fy + s.py) * DRIFT;
        }
      }

      // lines: brighten near the pointer
      g.lineWidth = edgeW;
      g.globalAlpha = edgeA;
      g.beginPath();
      const hotEdges = [];
      for (const [a, b] of edges) {
        if (hot) {
          const k = Math.max(0, 1 - Math.hypot((a.X + b.X) / 2 - ax, (a.Y + b.Y) / 2 - ay) / RADIUS);
          if (k > 0.02) { hotEdges.push([a, b, k]); continue; }
        }
        g.moveTo(a.X, a.Y); g.lineTo(b.X, b.Y);
      }
      g.stroke();
      for (const [a, b, k] of hotEdges) {
        g.globalAlpha = Math.min(1, edgeA + 0.6 * k * k);
        g.lineWidth = edgeW + k;
        g.beginPath(); g.moveTo(a.X, a.Y); g.lineTo(b.X, b.Y); g.stroke();
      }

      // stars: random twinkle, plus a lean and swell near the pointer
      for (const s of stars) {
        let e = env(s.tw, now);
        if (e < 0) { s.tw = null; e = 0; }
        const dx = ax - s.X, dy = ay - s.Y, dist = Math.hypot(dx, dy) || 1;
        const target = hot ? smooth(Math.max(0, 1 - dist / RADIUS)) : 0;
        s.hover += (target - s.hover) * 0.14;
        const lean = (6 * s.hover) / dist;
        const sx = s.X + dx * lean, sy = s.Y + dy * lean;
        // Twinkle: a soft halo that blooms, then the star itself swells and brightens.
        if (e > 0.02) {
          g.globalAlpha = (light ? 0.22 : 0.3) * e;
          g.beginPath(); g.arc(sx, sy, s.w * 6 * e + 2, 0, 7); g.fill();
          g.globalAlpha = (light ? 0.35 : 0.55) * e;
          g.beginPath(); g.arc(sx, sy, s.w * 3 * e + 1, 0, 7); g.fill();
        }
        g.globalAlpha = Math.min(1, starA + 0.3 * e + 0.3 * s.hover);
        g.beginPath();
        g.arc(sx, sy, (s.w / 2) * starR * (1 + 1.6 * e + 1.1 * s.hover), 0, 7);
        g.fill();
      }

      // sparkle crosses
      g.lineWidth = light ? 1.1 : 0.8;
      for (const s of sparks) {
        let e = env(s.tw, now);
        if (e < 0) { s.tw = null; e = 0; }
        g.globalAlpha = Math.min(1, (light ? 0.7 : 0.5) + 0.5 * e);
        const r = 5 * (0.85 + 1.1 * e);
        g.save();
        g.translate(s.x, s.y);
        g.rotate((Math.PI / 4) * e);
        g.beginPath(); g.moveTo(-r, 0); g.lineTo(r, 0); g.moveTo(0, -r); g.lineTo(0, r); g.stroke();
        g.restore();
      }
    }

    function loop(now) {
      // Twinkle at truly random moments: no period, a handful alive at once.
      if (now >= nextSpawn) {
        const pick = twinklers[Math.floor(Math.random() * twinklers.length)];
        if (!pick.tw) pick.tw = { t0: now, dur: 1800 + Math.random() * 3200 };
        nextSpawn = now - Math.log(1 - Math.random()) * 220; // exponential gaps, mean 220ms
      }
      draw(now);
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    }
    const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      hot = px >= 0 && py >= 0 && px <= r.width && py <= r.height;
    };
    const onLeave = () => { hot = false; };

    readInk();
    fallback.style.display = "none";
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });
    io.observe(box);
    const mo = new MutationObserver(() => { readInk(); if (reduce) draw(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    const onVis = () => { if (!document.hidden) start(); };

    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVis);
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect(); mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  });
</script>

<div class="constellation" bind:this={box}>
  <img bind:this={fallback} {src} alt="" width="848" height="848" />
  <canvas bind:this={canvas}></canvas>
</div>

<style>
  .constellation {
    position: absolute;
    inset: 0;
  }
  img {
    filter: var(--icon-filter);
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 50%;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
</style>
