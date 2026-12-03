"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

/* -------------------------------------------------------------------------- */
/*  Edit these                                                                */
/* -------------------------------------------------------------------------- */

const CONFIG = {
  name: "Khaled Ammar",
  tagline: "Crafting digital experiences that inspire and innovate",
};

const EXPLORE = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const ELSEWHERE = [
  { label: "GitHub", href: "https://github.com", external: true },
  { label: "LinkedIn", href: "https://linkedin.com", external: true },
  { label: "Behance", href: "https://behance.net", external: true },
  { label: "Email", href: "mailto:khaledammartz@gmail.com", external: false },
];

/* -------------------------------------------------------------------------- */
/*  Scene constants (SVG viewBox is 1440 x 440)                               */
/* -------------------------------------------------------------------------- */

const VB_W = 1440;
const VB_H = 440;
const HORIZON = 300; // where the sea of stars begins
const BOAT_Y = 328;
const BOAT_X0 = 470; // boat position at the top of the footer
const BOAT_X1 = 735; // boat position when you reach the bottom of the page
const BOAT_MAX = 768; // closest it can ever get to Earth
const BOAT_NEAR = 768; // where the boat sails to after being dragged away
const DRAG_MIN = 60; // furthest left you can drag it
const EARTH = { x: 925, y: 235, r: 100 };

/* The Moon: a tilted ellipse around Earth, passing behind and in front of it */
const MOON = { rx: 140, ry: 34, tilt: 0.17, r: 26, period: 32 };
const MOON_PHI0 = -0.9;

function moonPose(phi: number) {
  const px = Math.cos(phi) * MOON.rx;
  const py = Math.sin(phi) * MOON.ry;
  const c = Math.cos(MOON.tilt);
  const sn = Math.sin(MOON.tilt);
  return {
    x: EARTH.x + px * c - py * sn,
    y: EARTH.y + px * sn + py * c,
    depth: Math.sin(phi), // > 0 means on our side of Earth
  };
}

/* -------------------------------------------------------------------------- */
/*  Deterministic scene data (identical on server and client)                 */
/* -------------------------------------------------------------------------- */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A "dot" is a zero-length round-capped segment, so a whole field of stars is one <path>. */
const dot = (x: number, y: number) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;

function skyLayer(seed: number, n: number) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) d += dot(r() * VB_W, 6 + r() * (HORIZON - 22));
  return d;
}

const SKY_FAR = skyLayer(11, 260);
const SKY_MID = skyLayer(23, 120);
const SKY_NEAR = skyLayer(37, 36);

const TWINKLES = (() => {
  const r = rng(5);
  return Array.from({ length: 20 }, () => ({
    x: +(r() * VB_W).toFixed(0),
    y: +(6 + r() * 270).toFixed(0),
    s: +(1 + r() * 1.4).toFixed(1),
    d: +(-r() * 6).toFixed(1),
    t: +(2.4 + r() * 3).toFixed(1),
  }));
})();

const SPARKS = [
  { x: 330, y: 70, s: 0.9, d: 0 },
  { x: 800, y: 62, s: 0.7, d: -1.2 },
  { x: 1180, y: 150, s: 1, d: -2.1 },
  { x: 1340, y: 52, s: 0.6, d: -0.6 },
  { x: 120, y: 205, s: 0.8, d: -1.8 },
  { x: 1050, y: 38, s: 0.7, d: -2.7 },
];

/* The sea: rows of stars that follow a wave and get bigger toward the viewer */
const SEA = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9;
  const r = rng(900 + i * 13);
  const y = HORIZON + 4 + Math.pow(t, 1.35) * 128;
  const gap = 15 + t * 24;
  const amp = 1 + t * 3.2;
  const wl = 80 + t * 70;
  let d = "";
  for (let x = -60; x < VB_W + 60; x += gap) {
    if (r() < 0.1) continue;
    const xx = x + (r() - 0.5) * gap * 0.5;
    d += dot(xx, y + Math.sin((xx / wl) * Math.PI * 2 + i * 0.9) * amp + (r() - 0.5) * 1.5);
  }
  return {
    d,
    size: +(1 + t * 2.1).toFixed(2),
    o: +(0.28 + t * 0.5).toFixed(2),
    dur: +(3.2 + i * 0.35).toFixed(1),
    delay: +(-i * 0.7).toFixed(1),
    front: i >= 4, // rows drawn in front of the boat's hull
  };
});

/* Earth's reflection on the star sea */
function reflection(seed: number, n: number) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const t = r();
    const w = 12 + t * 62;
    d += dot(EARTH.x + (r() - 0.5) * 2 * w, HORIZON + 6 + t * 124);
  }
  return d;
}
const REFLECT_A = reflection(77, 90);
const REFLECT_B = reflection(78, 26);

/* A spiral galaxy built from dots */
function galaxy(seed: number, n: number, arms: number, R: number, twist: number) {
  const r = rng(seed);
  let a = "";
  let b = "";
  let c = "";
  for (let i = 0; i < n; i++) {
    const arm = i % arms;
    const t = Math.pow(r(), 0.75);
    const rad = 4 + t * R;
    const ang = (arm * 2 * Math.PI) / arms + t * twist + (r() - 0.5) * (0.7 - 0.35 * t);
    const x = Math.cos(ang) * rad + (r() - 0.5) * (5 + t * 10);
    const y = Math.sin(ang) * rad + (r() - 0.5) * (5 + t * 10);
    const k = r();
    if (k < 0.62) a += dot(x, y);
    else if (k < 0.92) b += dot(x, y);
    else c += dot(x, y);
  }
  return { a, b, c };
}
const GAL_BIG = galaxy(3, 560, 2, 120, 4.4);
const GAL_SMALL = galaxy(8, 220, 2, 60, 3.6);

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/*  Everything inherits --background / --foreground from globals.css.         */
/* -------------------------------------------------------------------------- */

const CSS = `
.ft {
  --ft-bg: var(--background, #FBF8F2);
  --ft-ink: var(--foreground, #0B0B0F);
  --ft-muted: color-mix(in srgb, var(--ft-ink) 62%, transparent);
  --ft-line: color-mix(in srgb, var(--ft-ink) 14%, transparent);
  --ft-line-strong: color-mix(in srgb, var(--ft-ink) 32%, transparent);
  --ft-accent: #FF7A3D;
  --ft-accent-hover: #FF9663;
  --ft-on-accent: #0B0B0F;
  --ft-accent-text: #FF7A3D;
  --ft-accent-wash: rgba(255, 122, 61, 0.12);
  --ft-ring: var(--ft-ink);

  /* scene */
  --ft-star: var(--ft-ink);
  --ft-figure: #0B0B0F;
  --ft-rim: transparent;
  --ft-ocean: #1E6BD0;
  --ft-land: #3F9E62;
  --ft-reflect: #2F7FD6;
  --ft-moon: #c9ccd4;
  --ft-moon-crater: #8d93a1;
  --ft-atmo-a: 0.35;
  --ft-neb-a: 0.16;
  --mx: 0;
  --my: 0;

  position: relative;
  overflow: hidden;
  background: var(--ft-bg);
  color: var(--ft-ink);
}
@media (prefers-color-scheme: dark) {
  .ft {
    --ft-rim: rgba(255, 255, 255, 0.75);
    --ft-reflect: #8EC5FF;
    --ft-moon: #dfe2e8;
    --ft-moon-crater: #9aa0ae;
    --ft-atmo-a: 0.5;
    --ft-neb-a: 0.1;
  }
}

.ft-muted { color: var(--ft-muted); }

/* ---------- reveal on scroll (only hidden once JS is running) ---------- */
.ft[data-ready="true"] .ft-rise {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity .7s ease, transform .7s cubic-bezier(.2, .7, .2, 1);
  transition-delay: calc(var(--i, 0) * 90ms);
}
.ft[data-ready="true"][data-in="true"] .ft-rise { opacity: 1; transform: none; }

/* ---------- links ---------- */
.ft-link {
  position: relative; display: inline-flex; align-items: center; gap: .4rem;
  padding: .35rem 0; font-size: 1rem; color: var(--ft-ink); text-decoration: none;
  transition: color .2s;
}
.ft-link::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: .15rem; height: 1px;
  background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform .3s ease;
}
.ft-link:hover { color: var(--ft-accent-text); }
.ft-link:hover::after { transform: scaleX(1); }
.ft-link:active { transform: translateY(1px); }
.ft-arrow { transition: transform .25s ease; }
.ft-link:hover .ft-arrow { transform: translate(2px, -2px); }

.ft-link:focus-visible, .ft-cta:focus-visible, .ft-top:focus-visible {
  outline: 2px solid var(--ft-ring); outline-offset: 4px; border-radius: 6px;
}

/* ---------- call to action ---------- */
.ft-cta {
  display: inline-flex; align-items: center; gap: .75rem; height: 3.5rem; padding: 0 2rem;
  border-radius: 999px; background: var(--ft-accent); color: var(--ft-on-accent);
  font-size: 1rem; font-weight: 500; text-decoration: none;
  transition: background-color .2s, transform .15s;
}
.ft-cta:hover { background: var(--ft-accent-hover); }
.ft-cta:active { transform: scale(.97); }
.ft-cta-arrow { transition: transform .25s ease; }
.ft-cta:hover .ft-cta-arrow { transform: translateX(4px); }

/* ---------- bottom bar ---------- */
.ft-bar { border-top: 1px solid var(--ft-line); }
.ft-top {
  display: inline-flex; align-items: center; gap: .6rem; height: 2.75rem; padding: 0 1.1rem 0 .9rem;
  border-radius: 999px; border: 1px solid var(--ft-line-strong); background: transparent;
  color: var(--ft-ink); font: inherit; font-size: .875rem; font-weight: 500; cursor: pointer;
  transition: border-color .2s, background-color .2s, transform .15s;
}
.ft-top:hover { border-color: var(--ft-accent); background: var(--ft-accent-wash); }
.ft-top:active { transform: scale(.96); }
.ft-top svg { transition: transform .25s ease; }
.ft-top:hover svg { transform: translateY(-3px); }
.ft-heart { display: inline-block; transform-origin: center; animation: ft-beat 1.8s ease-in-out infinite; }

/* ---------- scene ---------- */
.ft-scene {
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 14%);
  mask-image: linear-gradient(to bottom, transparent, #000 14%);
}
.ft-hint { transition: opacity .6s ease; }
.ft-hit { cursor: grab; }
.ft[data-drag="true"] .ft-hit, .ft[data-drag="true"] .ft-scene { cursor: grabbing; }
.ft-wakes { opacity: calc(.3 + var(--spd, 0) * .7); }

/* pointer parallax: three depth layers, the JS loop eases --mx / --my */
.ft-l1 { translate: calc(var(--mx) * -8px)  calc(var(--my) * -4px); }
.ft-l2 { translate: calc(var(--mx) * -16px) calc(var(--my) * -8px); }
.ft-l3 { translate: calc(var(--mx) * -28px) calc(var(--my) * -12px); }

.ft-twinkle { animation: ft-twinkle var(--t) ease-in-out var(--d) infinite; }
.ft-spark   { transform-box: fill-box; transform-origin: center; animation: ft-spark 3.4s ease-in-out var(--d) infinite; }
.ft-spin    { animation: ft-rot var(--spin, 170s) linear infinite; }

.ft-sea-row { animation: ft-wave var(--dur) ease-in-out var(--delay) infinite alternate; }
.ft-shimmer { animation: ft-shimmer 2.6s ease-in-out infinite alternate; }

.ft-land   { animation: ft-slide 90s linear infinite; }
.ft-clouds { animation: ft-slide 55s linear infinite; }
.ft-pulse  { transform-box: fill-box; transform-origin: center; animation: ft-pulse 6s ease-in-out infinite alternate; }

.ft-bob  { transform-origin: 0 0; animation: ft-bob 4.2s ease-in-out infinite alternate; }
.ft-wake { animation: ft-wake 2.4s linear var(--d) infinite; }
.ft-ripple { transform-box: fill-box; transform-origin: center; animation: ft-ripple 1.1s ease-out forwards; }
.ft-shoot  { animation: ft-shoot 11s linear 3s infinite; opacity: 0; }

@keyframes ft-twinkle { 0%, 100% { opacity: .15; } 50% { opacity: 1; } }
@keyframes ft-spark   { 0%, 100% { scale: .6; opacity: .4; } 50% { scale: 1; opacity: 1; } }
@keyframes ft-rot     { to { rotate: 360deg; } }
@keyframes ft-wave    { from { translate: -14px 0; opacity: calc(var(--o) * .6); } to { translate: 14px -2px; opacity: var(--o); } }
@keyframes ft-shimmer { from { opacity: .35; } to { opacity: 1; } }
@keyframes ft-slide   { from { translate: 0 0; } to { translate: -400px 0; } }
@keyframes ft-pulse   { from { opacity: .75; scale: 1; } to { opacity: 1; scale: 1.05; } }
@keyframes ft-bob     { from { translate: 0 -2px; rotate: -2.5deg; } to { translate: 0 3px; rotate: 2.5deg; } }
@keyframes ft-wake    { from { translate: 0 0; opacity: .9; } to { translate: -34px 2px; opacity: 0; } }
@keyframes ft-ripple  { from { scale: 1; opacity: .9; } to { scale: 7; opacity: 0; } }
@keyframes ft-shoot   {
  0%   { translate: 0 0; opacity: 0; }
  2%   { opacity: 1; }
  9%   { translate: -360px 120px; opacity: 0; }
  100% { translate: -360px 120px; opacity: 0; }
}
@keyframes ft-beat    { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.22); } }

@media (prefers-reduced-motion: reduce) {
  .ft-twinkle, .ft-spark, .ft-spin, .ft-sea-row, .ft-shimmer, .ft-land, .ft-clouds,
  .ft-pulse, .ft-bob, .ft-wake, .ft-ripple, .ft-shoot, .ft-heart { animation: none; }
  .ft-shoot { display: none; }
  .ft-l1, .ft-l2, .ft-l3 { translate: none; }
  .ft[data-ready="true"] .ft-rise { opacity: 1; transform: none; transition: none; }
  .ft-link, .ft-cta, .ft-top, .ft-arrow, .ft-cta-arrow, .ft-top svg { transition: none; }
}
`;

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

const ArrowUpRight = () => (
  <svg className="ft-arrow" aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l6-6M4 3h5v5" />
  </svg>
);

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* Oar / arm geometry for the rowing loop (pivot at the oarlock) */
const ROW = {
  dur: "2.8s",
  splines: ".45 0 .55 1;.45 0 .55 1",
  times: "0;.5;1",
  pivot: "14 -8",
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const boatRef = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const moonFrontRef = useRef<SVGGElement>(null);
  const moonBackRef = useRef<SVGGElement>(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [splash, setSplash] = useState(0);

  /* Animated state lives in a ref: the rAF loop writes straight to the DOM */
  const sim = useRef({
    tp: 0, x: BOAT_X0, vx: 0, lift: 0, boost: 0,
    mx: 0, my: 0, tmx: 0, tmy: 0,
    dragging: false, dragX: BOAT_X0, grab: 0, moved: false, startX: 0, suppressClick: false,
    auto: false, autoTp: 0,
    visible: false,
    kick: () => {},
  });

  /* client pixels -> scene units */
  const toVB = (clientX: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    return r ? ((clientX - r.left) / r.width) * VB_W : 0;
  };

  useEffect(() => {
    const el = ref.current;
    const boat = boatRef.current;
    const moonF = moonFrontRef.current;
    const moonB = moonBackRef.current;
    if (!el || !boat || !moonF || !moonB) return;

    setReady(true);
    const s = sim.current;

    /* Moon: drawn behind Earth on the far half of its orbit, in front on the near half */
    const placeMoon = (phi: number) => {
      const m = moonPose(phi);
      const tf = `translate(${m.x.toFixed(2)} ${m.y.toFixed(2)}) scale(${(1 + 0.16 * m.depth).toFixed(3)})`;
      const front = m.depth > 0;
      moonF.setAttribute("transform", tf);
      moonB.setAttribute("transform", tf);
      moonF.style.display = front ? "" : "none";
      moonB.style.display = front ? "none" : "";
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduce(true);
      setInView(true);
      placeMoon(MOON_PHI0);
      boat.setAttribute("transform", `translate(${(BOAT_X0 + BOAT_X1) / 2} ${BOAT_Y})`);
      return;
    }

    const t0 = performance.now();
    let raf = 0;
    let last = 0;

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    s.kick = schedule;

    function frame(now: number) {
      raf = 0;
      const dt = last ? Math.min(now - last, 40) / 1000 : 1 / 60;
      last = now;

      /* ---- moon: one lap every MOON.period seconds, counter-clockwise ---- */
      placeMoon(MOON_PHI0 - ((now - t0) / 1000) * ((Math.PI * 2) / MOON.period));

      /* ---- boat ---- */
      const km = 1 - Math.exp(-dt / 0.3);
      s.mx += (s.tmx - s.mx) * km;
      s.my += (s.tmy - s.my) * km;
      s.boost *= Math.exp(-dt / 2.6); // the current slowly pulls the boat back
      if (s.boost < 0.001) s.boost = 0;

      /* scrolling again hands control back to the page */
      if (s.auto && Math.abs(s.tp - s.autoTp) > 0.04) s.auto = false;

      const prevX = s.x;
      if (s.dragging) {
        /* follows your pointer, with a little weight */
        s.x += (s.dragX - s.x) * (1 - Math.exp(-dt / 0.05));
      } else if (s.auto) {
        /* rows home: quick at first, easing out as it nears Earth */
        const d = BOAT_NEAR - s.x;
        const step = clamp(Math.abs(d) * 0.9, 16, 120) * dt;
        s.x = Math.abs(d) <= step ? BOAT_NEAR : s.x + Math.sign(d) * step;
      } else {
        /* follows the scroll position */
        const target = Math.min(BOAT_X0 + (BOAT_X1 - BOAT_X0) * s.tp + s.boost * 60, BOAT_MAX);
        s.x += (target - s.x) * (1 - Math.exp(-dt / 0.22));
        if (Math.abs(target - s.x) < 0.05) s.x = target;
      }

      const vx = (s.x - prevX) / dt;
      s.vx += (vx - s.vx) * (1 - Math.exp(-dt / 0.12));
      s.lift += ((s.dragging ? 1 : 0) - s.lift) * (1 - Math.exp(-dt / 0.1));

      const rot = -clamp(s.vx * 0.04 + s.boost * 4, -7, 7); // bow lifts when moving
      const y = BOAT_Y - s.lift * 10;
      const sc = 1 + s.lift * 0.06;
      boat!.setAttribute(
        "transform",
        `translate(${s.x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(3)})`
      );
      boat!.style.setProperty("--spd", clamp(Math.abs(s.vx) / 90).toFixed(2));

      el!.style.setProperty("--mx", s.mx.toFixed(3));
      el!.style.setProperty("--my", s.my.toFixed(3));

      const moving =
        Math.abs(s.vx) > 0.5 ||
        s.dragging ||
        s.boost > 0 ||
        Math.abs(s.tmx - s.mx) > 0.001 ||
        Math.abs(s.tmy - s.my) > 0.001;

      if (s.visible || moving) schedule();
      else last = 0;
    }

    /* 0 at the top of the footer coming into view, 1 at the very bottom of the page */
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      s.tp = clamp((window.innerHeight - r.top) / Math.max(r.height, 1));
      schedule();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    /* reveal the text once, and only animate the scene while it is on screen */
    const io = new IntersectionObserver(
      ([entry]) => {
        s.visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.15) setInView(true);
        if (s.visible) schedule();
      },
      { threshold: [0, 0.15] }
    );
    io.observe(el);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ---------- interaction ---------- */
  const onSceneMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const s = sim.current;
    s.tmx = (e.clientX - r.left) / r.width - 0.5;
    s.tmy = (e.clientY - r.top) / r.height - 0.5;
    s.kick();
  };

  const onSceneLeave = () => {
    const s = sim.current;
    s.tmx = 0;
    s.tmy = 0;
    s.kick();
  };

  /* Click the stars: the boat surges toward Earth, then the current drags it back */
  const onSceneClick = () => {
    if (reduce) return;
    const s = sim.current;
    if (s.suppressClick) {
      s.suppressClick = false; // this click was the end of a drag
      return;
    }
    s.boost = Math.min(s.boost + 0.4, 1);
    s.kick();
    setSplash((n) => n + 1);
  };

  /* Grab the boat and pull it away from Earth; let go and it rows back on its own */
  const onBoatDown = (e: ReactPointerEvent<SVGGElement>) => {
    if (reduce) return;
    const s = sim.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.dragging = true;
    s.moved = false;
    s.startX = e.clientX;
    s.grab = s.x - toVB(e.clientX);
    s.dragX = s.x;
    ref.current?.setAttribute("data-drag", "true");
    s.kick();
  };

  const onBoatMove = (e: ReactPointerEvent<SVGGElement>) => {
    const s = sim.current;
    if (!s.dragging) return;
    if (Math.abs(e.clientX - s.startX) > 4) s.moved = true;
    s.dragX = clamp(toVB(e.clientX) + s.grab, DRAG_MIN, BOAT_MAX);
    s.kick();
  };

  const onBoatUp = (e: ReactPointerEvent<SVGGElement>) => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    ref.current?.removeAttribute("data-drag");
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);

    if (s.moved) {
      s.auto = true;
      s.autoTp = s.tp;
      s.suppressClick = true;
      window.setTimeout(() => {
        s.suppressClick = false;
      }, 60);
      setSplash((n) => n + 1);
    }
    s.kick();
  };

  const toTop = () =>
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  const rise = (i: number) => ({ "--i": i }) as CSSProperties;

  const SEA_PAD = "px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20";

  return (
    <footer ref={ref} id="footer" className="ft" data-ready={ready} data-in={inView}>
      <style>{CSS}</style>

      {/* ================= TOP: invitation + links ================= */}
      <div className={`mx-auto w-full pt-24 sm:pt-32 ${SEA_PAD}`}>
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2 className="ft-rise max-w-2xl text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl md:text-6xl" style={rise(0)}>
              Got a big idea?{" "}
              <span style={{ color: "var(--ft-accent-text)" }}>Let&apos;s land it together.</span>
            </h2>

            <p className="ft-rise ft-muted mt-6 max-w-md text-base leading-7" style={rise(1)}>
              {CONFIG.tagline}
            </p>

            <div className="ft-rise mt-9" style={rise(2)}>
              <Link href="#contact" className="ft-cta">
                Start a conversation
                <svg className="ft-cta-arrow" aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9h12M10 4l5 5-5 5" />
                </svg>
              </Link>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 lg:pt-3">
            <div className="ft-rise" style={rise(3)}>
              <h3 className="ft-muted text-sm font-medium">Explore</h3>
              <ul className="mt-3 flex flex-col">
                {EXPLORE.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="ft-link">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="ft-rise" style={rise(4)}>
              <h3 className="ft-muted text-sm font-medium">Elsewhere</h3>
              <ul className="mt-3 flex flex-col">
                {ELSEWHERE.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="ft-link"
                      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {l.label}
                      {l.external && (
                        <>
                          <ArrowUpRight />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
      </div>

      {/* ================= SCENE: a boat on a sea of stars, rowing toward Earth ================= */}
      <div
        aria-hidden="true"
        className="ft-scene relative mt-12 cursor-pointer select-none overflow-hidden"
        style={{ height: "max(240px, min(30.55vw, 640px))", touchAction: "pan-y" }}
        onPointerMove={onSceneMove}
        onPointerLeave={onSceneLeave}
        onClick={onSceneClick}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="xMidYMax slice"
          focusable="false"
          className="absolute bottom-0 left-1/2 -translate-x-1/2"
          style={{ width: "max(100%, 780px)", height: "auto" }}
        >
          <defs>
            {/* 4-point sparkle */}
            <path id="ft-spark" d="M0 -9C1 -2 2 -1 9 0 2 1 1 2 0 9-1 2-2 1-9 0-2-1-1-2 0-9Z" />

            {/* galaxies */}
            <g id="ft-gal-big" strokeLinecap="round" fill="none">
              <circle r="30" fill="url(#ft-core)" stroke="none" />
              <path d={GAL_BIG.a} strokeWidth="1.1" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.55 }} />
              <path d={GAL_BIG.b} strokeWidth="1.8" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.85 }} />
              <path d={GAL_BIG.c} strokeWidth="2.4" style={{ stroke: "var(--ft-accent)" }} />
              <circle r="2.6" style={{ fill: "var(--ft-accent)" }} stroke="none" />
            </g>
            <g id="ft-gal-small" strokeLinecap="round" fill="none">
              <circle r="16" fill="url(#ft-core)" stroke="none" />
              <path d={GAL_SMALL.a} strokeWidth="1" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.5 }} />
              <path d={GAL_SMALL.b} strokeWidth="1.6" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.8 }} />
              <path d={GAL_SMALL.c} strokeWidth="2" style={{ stroke: "var(--ft-accent)" }} />
            </g>

            {/* Earth surface tiles (400 wide, they scroll sideways to fake rotation) */}
            <g id="ft-land-tile">
              <g style={{ fill: "var(--ft-land)" }}>
                <path d="M40 -60C70 -70 95 -50 90 -25 85 -5 100 10 85 35 75 55 60 70 50 60 45 40 55 20 40 5 25 -10 20 -40 40 -60Z" />
                <path d="M180 -62C205 -70 235 -60 245 -40 260 -20 250 5 238 25 228 45 215 65 200 55 190 35 195 15 180 0 165 -15 160 -45 180 -62Z" />
                <path d="M270 -68C310 -76 355 -66 372 -44 380 -25 360 -12 340 -16 320 -6 300 -20 280 -30 262 -42 258 -58 270 -68Z" />
                <path d="M120 20C132 14 142 22 138 32 132 40 118 36 120 20Z" />
                <path d="M330 40C350 34 366 44 358 56 346 62 328 56 330 40Z" />
              </g>
              <g fill="#fff" fillOpacity=".88">
                <path d="M0 -102H400V-88C360 -82 320 -92 280 -86 240 -80 200 -92 160 -86 120 -80 80 -90 40 -85 20 -83 10 -87 0 -86Z" />
                <path d="M0 102H400V90C350 96 300 88 250 93 200 98 150 88 100 93 50 98 20 90 0 92Z" />
              </g>
            </g>
            <g id="ft-cloud-tile" fill="#fff" fillOpacity=".55">
              <ellipse cx="60" cy="-40" rx="26" ry="5" />
              <ellipse cx="150" cy="-10" rx="30" ry="5" />
              <ellipse cx="240" cy="30" rx="34" ry="6" />
              <ellipse cx="330" cy="-60" rx="22" ry="4" />
              <ellipse cx="120" cy="55" rx="28" ry="5" />
              <ellipse cx="290" cy="72" rx="24" ry="4" />
            </g>

            {/* the Moon */}
            <g id="ft-moon">
              <circle r={MOON.r} style={{ fill: "var(--ft-moon)", stroke: "var(--ft-line-strong)" }} strokeWidth=".8" />
              <g style={{ fill: "var(--ft-moon-crater)" }} fillOpacity=".55">
                <circle cx="-8" cy="-6" r="6" />
                <circle cx="9" cy="4" r="4.2" />
                <circle cx="-3" cy="12" r="3" />
                <circle cx="12" cy="-12" r="2.6" />
                <circle cx="-15" cy="8" r="2.2" />
              </g>
              <circle r={MOON.r} fill="url(#ft-moon-shade)" />
            </g>

            <clipPath id="ft-earth-clip">
              <circle r={EARTH.r} />
            </clipPath>

            {/* gradients */}
            <radialGradient id="ft-atmo" cx="50%" cy="50%" r="50%">
              <stop offset="0.58" stopColor="#6EB6FF" stopOpacity="0" />
              <stop offset="0.62" style={{ stopColor: "#6EB6FF", stopOpacity: "var(--ft-atmo-a)" }} />
              <stop offset="1" stopColor="#6EB6FF" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ft-shade" cx="35%" cy="30%" r="85%">
              <stop offset="0" stopColor="#00081c" stopOpacity="0" />
              <stop offset="0.55" stopColor="#00081c" stopOpacity="0.08" />
              <stop offset="1" stopColor="#00081c" stopOpacity="0.7" />
            </radialGradient>
            <radialGradient id="ft-moon-shade" cx="35%" cy="30%" r="85%">
              <stop offset="0" stopColor="#00081c" stopOpacity="0" />
              <stop offset="0.5" stopColor="#00081c" stopOpacity="0.1" />
              <stop offset="1" stopColor="#00081c" stopOpacity="0.62" />
            </radialGradient>
            <radialGradient id="ft-core">
              <stop offset="0" style={{ stopColor: "var(--ft-accent)", stopOpacity: 0.7 }} />
              <stop offset="1" style={{ stopColor: "var(--ft-accent)", stopOpacity: 0 }} />
            </radialGradient>
            <radialGradient id="ft-neb">
              <stop offset="0" style={{ stopColor: "var(--ft-accent)", stopOpacity: "var(--ft-neb-a)" }} />
              <stop offset="1" style={{ stopColor: "var(--ft-accent)", stopOpacity: 0 }} />
            </radialGradient>
            <radialGradient id="ft-neb2">
              <stop offset="0" style={{ stopColor: "#6EB6FF", stopOpacity: "calc(var(--ft-neb-a) * .8)" }} />
              <stop offset="1" stopColor="#6EB6FF" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ft-horizon">
              <stop offset="0" style={{ stopColor: "var(--ft-accent)", stopOpacity: 0.3 }} />
              <stop offset="1" style={{ stopColor: "var(--ft-accent)", stopOpacity: 0 }} />
            </radialGradient>
            <linearGradient id="ft-haze" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--ft-bg)", stopOpacity: 0 }} />
              <stop offset="0.22" style={{ stopColor: "var(--ft-bg)", stopOpacity: 0.85 }} />
              <stop offset="0.4" style={{ stopColor: "var(--ft-bg)", stopOpacity: 1 }} />
            </linearGradient>
            <linearGradient id="ft-trail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="90" y2="-30">
              <stop offset="0" style={{ stopColor: "var(--ft-star)", stopOpacity: 1 }} />
              <stop offset="1" style={{ stopColor: "var(--ft-star)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>

          {/* ---------- sky ---------- */}
          <g className="ft-l1">
            <ellipse cx="640" cy="150" rx="720" ry="62" transform="rotate(-14 640 150)" fill="url(#ft-neb)" />
            <ellipse cx="900" cy="110" rx="420" ry="40" transform="rotate(-14 900 110)" fill="url(#ft-neb2)" />
            <path d={SKY_FAR} strokeLinecap="round" strokeWidth="1" fill="none" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.45 }} />
          </g>

          <g className="ft-l1">
            {/* far galaxies */}
            <g transform="translate(205 150) rotate(18) scale(1 .45)">
              <g className="ft-spin" style={{ "--spin": "220s" } as CSSProperties}>
                <use href="#ft-gal-small" />
              </g>
            </g>
            <g transform="translate(1275 92) rotate(-35) scale(.8 .32)">
              <g className="ft-spin" style={{ "--spin": "260s" } as CSSProperties}>
                <use href="#ft-gal-small" />
              </g>
            </g>
          </g>

          <g className="ft-l2">
            {/* the main galaxy, tilted and slowly turning */}
            <g transform="translate(610 105) rotate(-22) scale(1 .5)">
              <g className="ft-spin">
                <use href="#ft-gal-big" />
              </g>
            </g>
            <path d={SKY_MID} strokeLinecap="round" strokeWidth="1.5" fill="none" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.6 }} />
          </g>

          <g className="ft-l3">
            <path d={SKY_NEAR} strokeLinecap="round" strokeWidth="2.2" fill="none" style={{ stroke: "var(--ft-star)", strokeOpacity: 0.85 }} />
            {TWINKLES.map((t, i) => (
              <circle
                key={i}
                className="ft-twinkle"
                cx={t.x}
                cy={t.y}
                r={t.s}
                style={{ fill: "var(--ft-star)", "--t": `${t.t}s`, "--d": `${t.d}s` } as CSSProperties}
              />
            ))}
            {SPARKS.map((s, i) => (
              <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
                <g className="ft-spark" style={{ "--d": `${s.d}s` } as CSSProperties}>
                  <use href="#ft-spark" style={{ fill: "var(--ft-accent)" }} />
                </g>
              </g>
            ))}
          </g>

          {/* shooting star */}
          <g transform="translate(1120 36)">
            <g className="ft-shoot">
              <path d="M0 0L90 -30" stroke="url(#ft-trail)" strokeWidth="2" strokeLinecap="round" fill="none" />
            </g>
          </g>

          {/* warm glow along the horizon */}
          <ellipse cx={VB_W / 2} cy={HORIZON + 2} rx="680" ry="26" fill="url(#ft-horizon)" />

          {/* ---------- Moon orbit (far half) and Moon when it is behind Earth ---------- */}
          <g transform={`translate(${EARTH.x} ${EARTH.y}) rotate(${((MOON.tilt * 180) / Math.PI).toFixed(1)})`}>
            <path
              d={`M${-MOON.rx} 0A${MOON.rx} ${MOON.ry} 0 0 1 ${MOON.rx} 0`}
              fill="none" strokeLinecap="round" strokeDasharray="1 7" strokeWidth="1.4"
              style={{ stroke: "var(--ft-star)", strokeOpacity: 0.3 }}
            />
          </g>
          <g ref={moonBackRef} transform={`translate(${moonPose(MOON_PHI0).x.toFixed(2)} ${moonPose(MOON_PHI0).y.toFixed(2)})`} style={{ display: moonPose(MOON_PHI0).depth > 0 ? "none" : undefined }}>
            <use href="#ft-moon" />
          </g>

          {/* ---------- Earth ---------- */}
          <g transform={`translate(${EARTH.x} ${EARTH.y})`}>
            <g className="ft-pulse">
              <circle r={EARTH.r * 1.65} fill="url(#ft-atmo)" />
            </g>
            <g clipPath="url(#ft-earth-clip)">
              <rect x={-EARTH.r} y={-EARTH.r} width={EARTH.r * 2} height={EARTH.r * 2} style={{ fill: "var(--ft-ocean)" }} />
              <g transform={`translate(${-EARTH.r} 0)`}>
                <g className="ft-land">
                  <use href="#ft-land-tile" />
                  <use href="#ft-land-tile" x="400" />
                </g>
              </g>
              <g transform={`translate(${-EARTH.r} 0)`}>
                <g className="ft-clouds">
                  <use href="#ft-cloud-tile" />
                  <use href="#ft-cloud-tile" x="400" />
                </g>
              </g>
              <circle r={EARTH.r} fill="url(#ft-shade)" />
            </g>
            <circle r={EARTH.r} fill="none" stroke="#9fd0ff" strokeOpacity=".5" strokeWidth="1.5" />
          </g>

          {/* Moon orbit (near half) and Moon when it passes in front of Earth */}
          <g transform={`translate(${EARTH.x} ${EARTH.y}) rotate(${((MOON.tilt * 180) / Math.PI).toFixed(1)})`}>
            <path
              d={`M${-MOON.rx} 0A${MOON.rx} ${MOON.ry} 0 0 0 ${MOON.rx} 0`}
              fill="none" strokeLinecap="round" strokeDasharray="1 7" strokeWidth="1.4"
              style={{ stroke: "var(--ft-star)", strokeOpacity: 0.3 }}
            />
          </g>
          <g ref={moonFrontRef} transform={`translate(${moonPose(MOON_PHI0).x.toFixed(2)} ${moonPose(MOON_PHI0).y.toFixed(2)})`} style={{ display: moonPose(MOON_PHI0).depth > 0 ? undefined : "none" }}>
            <use href="#ft-moon" />
          </g>

          {/* haze: the bottom of Earth sinks into the star sea */}
          <rect x="0" y={HORIZON - 4} width={VB_W} height={VB_H - HORIZON + 4} fill="url(#ft-haze)" />

          {/* ---------- sea of stars (back rows) ---------- */}
          {SEA.filter((r) => !r.front).map((r, i) => (
            <path
              key={i}
              className="ft-sea-row"
              d={r.d}
              fill="none"
              strokeLinecap="round"
              strokeWidth={r.size}
              style={{ stroke: "var(--ft-star)", "--o": r.o, "--dur": `${r.dur}s`, "--delay": `${r.delay}s` } as CSSProperties}
            />
          ))}

          {/* Earth's reflection */}
          <g className="ft-shimmer">
            <path d={REFLECT_A} fill="none" strokeLinecap="round" strokeWidth="1.8" style={{ stroke: "var(--ft-reflect)", strokeOpacity: 0.8 }} />
            <path d={REFLECT_B} fill="none" strokeLinecap="round" strokeWidth="3" style={{ stroke: "var(--ft-reflect)" }} />
          </g>

          {/* ---------- the boat ---------- */}
          <g
            ref={boatRef}
            transform={`translate(${BOAT_X0} ${BOAT_Y})`}
            style={{ filter: "drop-shadow(0 0 1.2px var(--ft-rim))" }}
            onPointerDown={onBoatDown}
            onPointerMove={onBoatMove}
            onPointerUp={onBoatUp}
            onPointerCancel={onBoatUp}
          >
            {/* ripple when you nudge it */}
            {splash > 0 && (
              <ellipse key={splash} className="ft-ripple" cx="0" cy="14" rx="10" ry="2.6" fill="none" stroke="var(--ft-accent)" strokeWidth="1.2" />
            )}

            {/* wake: gets brighter the faster the boat moves */}
            <g className="ft-wakes">
            {[
              { x: -64, y: 8, d: 0 },
              { x: -78, y: 12, d: -0.5 },
              { x: -92, y: 7, d: -1 },
              { x: -66, y: 2, d: -1.5 },
              { x: -84, y: 16, d: -2 },
            ].map((w, i) => (
              <circle key={i} className="ft-wake" cx={w.x} cy={w.y} r="1.7" style={{ fill: "var(--ft-accent)", "--d": `${w.d}s` } as CSSProperties} />
            ))}
            </g>

            <g className="ft-bob">
              {/* hull */}
              <path d="M-52 -10C-46 12 -26 19 0 19 26 19 46 12 52 -10 26 -4 -26 -4 -52 -10Z" style={{ fill: "var(--ft-figure)" }} />
              <path d="M-49 -8C-24 -2 24 -2 49 -8" fill="none" stroke="var(--ft-accent)" strokeWidth="1.6" strokeLinecap="round" />

              {/* seat */}
              <rect x="-14" y="-9" width="16" height="2.6" style={{ fill: "var(--ft-figure)" }} />

              {/* the stick figure */}
              <g fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--ft-figure)" }}>
                <circle cx="-5" cy="-45" r="6.5" style={{ fill: "var(--ft-figure)" }} />
                <path d="M-6 -37L-8 -12" />
                <path d="M-8 -12L6 -15L9 -7" />

                {/* arm follows the oar handle */}
                <line x1="-6" y1="-35" x2="-8.2" y2="-25.8">
                  {!reduce && (
                    <>
                      <animate attributeName="x2" values="-8.2;1;-8.2" keyTimes={ROW.times} calcMode="spline" keySplines={ROW.splines} dur={ROW.dur} repeatCount="indefinite" />
                      <animate attributeName="y2" values="-25.8;-33.3;-25.8" keyTimes={ROW.times} calcMode="spline" keySplines={ROW.splines} dur={ROW.dur} repeatCount="indefinite" />
                    </>
                  )}
                </line>
              </g>

              {/* oar */}
              <g>
                {!reduce && (
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    values={`-12 ${ROW.pivot};12 ${ROW.pivot};-12 ${ROW.pivot}`}
                    keyTimes={ROW.times}
                    calcMode="spline"
                    keySplines={ROW.splines}
                    dur={ROW.dur}
                    repeatCount="indefinite"
                  />
                )}
                <line x1="-4" y1="-30" x2="28.9" y2="10.2" strokeWidth="2.2" strokeLinecap="round" style={{ stroke: "var(--ft-figure)" }} />
                <line x1="28.9" y1="10.2" x2="35.2" y2="18" strokeWidth="4.6" strokeLinecap="round" stroke="var(--ft-accent)" />
              </g>
              <circle cx="14" cy="-8" r="2" style={{ fill: "var(--ft-figure)" }} />
            </g>

            {/* generous invisible grab area */}
            <rect className="ft-hit" x="-72" y="-74" width="144" height="116" fill="transparent" />
          </g>

          {/* ---------- sea of stars (front rows, overlap the hull) ---------- */}
          {SEA.filter((r) => r.front).map((r, i) => (
            <path
              key={i}
              className="ft-sea-row"
              d={r.d}
              fill="none"
              strokeLinecap="round"
              strokeWidth={r.size}
              style={{ stroke: "var(--ft-star)", "--o": r.o, "--dur": `${r.dur}s`, "--delay": `${r.delay}s` } as CSSProperties}
            />
          ))}
        </svg>

        <span
          className={`ft-hint ft-muted pointer-events-none absolute bottom-4 left-4 text-xs sm:left-8 md:left-12 lg:left-16 xl:left-20 ${splash > 0 ? "opacity-0" : "opacity-100"}`}
        >
          Drag the boat away. It will row its way back
        </span>
      </div>

      {/* ================= BOTTOM BAR ================= */}
      <div className="ft-bar">
        <div className={`mx-auto flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-4 py-6 text-sm ${SEA_PAD}`}>
          <p className="ft-muted flex flex-wrap items-center gap-x-1.5">
            <span>Made with</span>
            <svg className="ft-heart" aria-label="love" role="img" width="14" height="14" viewBox="0 0 24 24" fill="var(--ft-accent)">
              <path d="M12 21s-6.7-4.35-9.33-8.2C-.43 8.12 1.5 3 6 3c2.1 0 4 1.2 5 3 1-1.8 2.9-3 5-3 4.5 0 6.43 5.12 3.33 9.8C18.7 16.65 12 21 12 21z" />
            </svg>
            <span>
              by {CONFIG.name} © {new Date().getFullYear()}
            </span>
          </p>

          <div className="flex items-center gap-5">
            <Link href="/privacy" className="ft-link ft-muted" style={{ fontSize: ".875rem" }}>
              Privacy
            </Link>
            <button type="button" className="ft-top" onClick={toTop}>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
              </svg>
              Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}