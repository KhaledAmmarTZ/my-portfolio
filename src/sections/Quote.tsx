"use client";

/* Save as app/solar-system/page.tsx  →  visit /solar-system */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";

type Key = "look" | "work" | "feel";

const WORDS: { w: string; k?: Key; hot?: boolean }[] = [
  { w: "Good" }, { w: "design" }, { w: "is" }, { w: "not" }, { w: "just" }, { w: "about" },
  { w: "how", k: "look" }, { w: "things", k: "look" }, { w: "look,", k: "look", hot: true },
  { w: "but" },
  { w: "how", k: "work" }, { w: "they", k: "work" }, { w: "work", k: "work", hot: true },
  { w: "and" },
  { w: "how", k: "feel" }, { w: "they", k: "feel" }, { w: "make", k: "feel" },
  { w: "people", k: "feel" }, { w: "feel.", k: "feel", hot: true },
];
const N4 = WORDS.length + 4;
const RUNS = WORDS.reduce<{ k?: Key; start: number; words: typeof WORDS }[]>((acc, word, i) => {
  const prev = acc[acc.length - 1];
  if (prev && prev.k === word.k) prev.words.push(word);
  else acc.push({ k: word.k, start: i, words: [word] });
  return acc;
}, []);

/* ---------------------------------- planets ---------------------------------- */
/* r: orbit radius (fraction of the system), size: px, per: relative orbital speed */
type Spot = [number, number, number, string]; // lon, lat, radius (fraction of planet), colour
type Band = [number, number, string]; // from y, to y (-1..1), colour
const PLANETS: {
  name: string; r: number; size: number; per: number; col: number[]; a0: number; rot: number;
  bands?: Band[]; spots?: Spot[]; atm?: string; ring?: boolean; ringV?: boolean;
}[] = [
  { name: "Mercury", r: 0.15, size: 3.4, per: 4.15, col: [150, 144, 138], a0: 0.4, rot: 0.08,
    spots: [[0.3, 0.2, 0.16, "rgba(70,66,62,.55)"], [1.2, -0.4, 0.2, "rgba(70,66,62,.5)"], [2.3, 0.5, 0.12, "rgba(70,66,62,.55)"],
      [3.6, -0.1, 0.18, "rgba(70,66,62,.5)"], [4.8, 0.35, 0.14, "rgba(70,66,62,.55)"], [5.6, -0.5, 0.13, "rgba(70,66,62,.5)"]] },
  { name: "Venus", r: 0.23, size: 5.4, per: 1.62, col: [222, 184, 120], a0: 2.1, rot: 0.04, atm: "255,220,150",
    bands: [[-1, -0.55, "rgba(240,214,160,.5)"], [-0.2, 0.15, "rgba(190,140,80,.45)"], [0.4, 0.7, "rgba(245,225,175,.45)"]] },
  { name: "Earth", r: 0.32, size: 5.8, per: 1.0, col: [28, 88, 188], a0: 4.0, rot: 0.3, atm: "110,180,255",
    spots: [[0.4, 0.35, 0.34, "#3f8f4f"], [1.3, -0.2, 0.3, "#4a9a55"], [3.0, 0.1, 0.38, "#6a8f48"], [4.2, -0.45, 0.26, "#c9b57a"], [5.3, 0.5, 0.22, "#3f8f4f"],
      [0.9, 0.1, 0.22, "rgba(255,255,255,.55)"], [2.2, 0.4, 0.2, "rgba(255,255,255,.5)"], [3.8, -0.3, 0.24, "rgba(255,255,255,.55)"], [5.0, 0, 0.2, "rgba(255,255,255,.5)"]],
    bands: [[-1, -0.88, "rgba(255,255,255,.85)"], [0.88, 1, "rgba(255,255,255,.85)"]] },
  { name: "Mars", r: 0.41, size: 4.4, per: 0.53, col: [196, 98, 62], a0: 5.3, rot: 0.29, atm: "255,170,120",
    bands: [[-1, -0.86, "rgba(255,255,255,.85)"]],
    spots: [[0.5, 0.2, 0.3, "rgba(90,40,25,.55)"], [2.0, -0.1, 0.26, "rgba(90,40,25,.5)"], [3.5, 0.3, 0.22, "rgba(90,40,25,.55)"], [5.0, -0.3, 0.28, "rgba(90,40,25,.5)"]] },
  { name: "Jupiter", r: 0.57, size: 14, per: 0.084, col: [214, 180, 140], a0: 1.2, rot: 0.6,
    bands: [[-1, -0.78, "rgba(170,120,80,.55)"], [-0.78, -0.6, "rgba(235,215,185,.5)"], [-0.6, -0.4, "rgba(185,125,80,.6)"], [-0.4, -0.2, "rgba(238,220,190,.55)"],
      [-0.2, 0.05, "rgba(195,135,90,.6)"], [0.05, 0.25, "rgba(240,225,195,.55)"], [0.25, 0.45, "rgba(180,120,75,.55)"], [0.45, 0.65, "rgba(235,215,185,.5)"],
      [0.65, 0.85, "rgba(175,120,80,.5)"], [0.85, 1, "rgba(150,110,80,.5)"]],
    spots: [[1.0, 0.32, 0.17, "rgba(190,80,50,.9)"]] },
  { name: "Saturn", r: 0.72, size: 11.5, per: 0.034, col: [228, 205, 150], a0: 3.3, rot: 0.5, ring: true,
    bands: [[-1, -0.7, "rgba(200,170,120,.5)"], [-0.45, -0.2, "rgba(240,225,180,.5)"], [0.05, 0.3, "rgba(205,175,125,.5)"], [0.5, 0.75, "rgba(240,225,185,.45)"]] },
  { name: "Uranus", r: 0.86, size: 8, per: 0.012, col: [150, 215, 222], a0: 5.8, rot: 0.2, atm: "170,235,240", ringV: true,
    bands: [[-0.15, 0.1, "rgba(190,238,240,.35)"]] },
  { name: "Neptune", r: 1.0, size: 7.8, per: 0.006, col: [50, 80, 200], a0: 0.9, rot: 0.22, atm: "110,150,255",
    bands: [[-0.6, -0.4, "rgba(110,150,255,.35)"], [0.1, 0.3, "rgba(20,40,130,.4)"], [0.55, 0.7, "rgba(120,160,255,.3)"]],
    spots: [[1.5, -0.25, 0.2, "rgba(15,25,100,.7)"]] },
];

/* ---------------------------------- helpers ---------------------------------- */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const STARS = (() => {
  const r = rng(21);
  return Array.from({ length: 260 }, () => ({ x: r(), y: r(), z: r(), ph: r() * 6.28 }));
})();
/* the sun's surface: granulation cells and sunspots (lon, lat, size) */
const GRAN = (() => {
  const r = rng(31);
  return Array.from({ length: 110 }, (_, i) => ({
    lon: r() * Math.PI * 2, lat: (r() - 0.5) * 2.6, rad: 0.05 + r() * 0.1, hot: i % 3 !== 0,
  }));
})();
const SUNSPOTS: [number, number, number][] = [[0.9, 0.3, 0.1], [2.7, -0.35, 0.075], [4.4, 0.2, 0.085]];

/* more blinking stars (x, y in 0..1 of the section; z = depth) */
const TWINK = (() => {
  const r = rng(9);
  return Array.from({ length: 52 }, () => ({
    x: r(), y: r(), z: r(), s: 0.8 + r() * 1.5, ph: r() * 6.28, sp: 0.9 + r() * 2.6,
  }));
})();
/* accent four-point sparkles */
const SPARKS = [
  [0.08, 0.3, 0.9], [0.34, 0.12, 0.7], [0.62, 0.9, 1], [0.93, 0.18, 0.6], [0.46, 0.62, 0.8],
  [0.2, 0.9, 0.7], [0.83, 0.55, 0.65], [0.7, 0.08, 0.8], [0.04, 0.58, 0.6],
].map(([x, y, s], i) => ({ x, y, s, d: i * 1.3 }));
/* constellations: points are in a unit box, edges join point indexes */
const CONSTS = [
  { name: "Ursa Major", x: 0.05, y: 0.07, w: 0.28,
    pts: [[0, 0.62], [0.18, 0.5], [0.32, 0.42], [0.5, 0.35], [0.52, 0.62], [0.78, 0.68], [0.8, 0.4]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { name: "Cassiopeia", x: 0.5, y: 0.06, w: 0.2,
    pts: [[0, 0.3], [0.22, 0.8], [0.5, 0.45], [0.75, 0.85], [1, 0.2]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { name: "Orion", x: 0.06, y: 0.76, w: 0.17,
    pts: [[0.2, 0], [0.8, 0.05], [0.35, 0.5], [0.5, 0.48], [0.65, 0.46], [0.25, 1], [0.85, 0.95]],
    edges: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1]] },
  { name: "Crux", x: 0.85, y: 0.78, w: 0.09,
    pts: [[0.5, 0], [0.5, 1], [0.15, 0.4], [0.85, 0.55]],
    edges: [[0, 1], [2, 3]] },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => x * x * (3 - 2 * x);
const TAU = Math.PI * 2;
const TILT = -0.32; // how the system is turned on screen
const SQ = 0.4; // how flat we see it
const CT = Math.cos(TILT);
const ST = Math.sin(TILT);

/* ----------------------------------- styles ---------------------------------- */
const CSS = `
@property --dim { syntax: '<number>'; inherits: false; initial-value: 1; }
@property --ul  { syntax: '<color>';  inherits: false; initial-value: #FF7A3D; }
.s {
  --accent: #FF7A3D;
  --ink: var(--foreground, #0B0B0F);
  --bg: var(--background, #FBF8F2);
  --muted: color-mix(in srgb, var(--ink) 58%, transparent);
  --p: 0; --n4: ${N4};
  position: relative; overflow: hidden; min-height: 100svh; display: grid; align-items: center;
  background: var(--bg); color: var(--ink); contain: paint;
  -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
}
.s *, .s *::before, .s *::after { -webkit-user-select: none; user-select: none; }
.s ::selection { background: transparent; }
.s-quote { cursor: default; }
.s-w {
  --w: clamp(0, calc((var(--p) * var(--n4) - var(--i)) / 4), 1);
  display: inline-block;
  opacity: calc((.14 + var(--w) * .86) * var(--dim));
  transform: translate3d(0, calc((1 - var(--w)) * .28em), 0);
  transition: --dim .35s ease, color .35s ease;
}
.s-w[data-hot], .s-w[data-on] { color: var(--accent); }
.s-phrase {
  --u: clamp(0, calc((var(--p) * var(--n4) - var(--s)) / var(--len)), 1);
  --ul: var(--accent);
  padding-bottom: .1em; cursor: pointer;
  background-image: linear-gradient(var(--ul), var(--ul));
  background-repeat: no-repeat; background-position: left bottom;
  background-size: calc(var(--u) * 100%) 2px;
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
  transition: --ul .35s ease;
}
.s[data-focus] .s-w:not([data-on]) { --dim: .26; }
.s[data-focus] .s-phrase:not([data-on]) { --ul: color-mix(in srgb, var(--accent) 30%, transparent); }
@media (prefers-reduced-motion: reduce) { .s-w, .s-phrase { transition: none; } }
`;

/* --------------------------------- component --------------------------------- */
export default function SolarSystemPage() {
  const rootRef = useRef<HTMLElement>(null);
  const colRef = useRef<HTMLDivElement>(null); // the quote column (drives the reading progress)
  const sysRef = useRef<HTMLDivElement>(null); // mobile only: the space reserved for the solar system
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [focus, setFocus] = useState<Key | null>(null);
  const focusRef = useRef<Key | null>(null);
  const pulseReq = useRef(false);
  const lastPointer = useRef("mouse");
  const ptr = useRef({ x: -1e4, y: -1e4, nx: 0, ny: 0, inside: false });
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    focusRef.current = focus;
    if (focus) pulseReq.current = true;
    kick.current();
  }, [focus]);

  useEffect(() => {
    const root = rootRef.current;
    const col = colRef.current;
    const cv = canvasRef.current;
    if (!root || !col || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desk = window.matchMedia("(min-width: 1024px)"); // same point as Tailwind's lg:
    const SPARK = new Path2D("M0 -9C1 -2 2 -1 9 0 2 1 1 2 0 9-1 2-2 1-9 0-2-1-1-2 0-9Z");
    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      W = root.offsetWidth;
      H = root.offsetHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    };
    let ir = "11,11,15";
    const readTheme = () => {
      const m = getComputedStyle(root).color.match(/[\d.]+/g);
      if (m) ir = `${m[0]},${m[1]},${m[2]}`;
    };

    const st = {
      cur: 0, first: true, boost: 0, mx: 0, my: 0, pSet: -1, moon: 0, hover: -1,
      ang: PLANETS.map((p) => p.a0),
      slow: PLANETS.map(() => 0), // 0..1 how much each planet is held still by hover
      pulses: [] as number[],
      shoot: null as null | { x: number; y: number; born: number },
      next: 3500,
      pos: PLANETS.map(() => ({ x: 0, y: 0, r: 0 })),
    };
    let last = 0, raf = 0, visible = reduce, alive = true;

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = last ? Math.min(now - last, 40) / 1000 : 1 / 60;
      last = now;
      const t = now / 1000;

      /* reading progress */
      const vh = window.innerHeight;
      const rect = col.getBoundingClientRect();
      const target = reduce ? 1 : clamp((vh * 0.85 - rect.top) / (vh * 0.3 + rect.height));
      if (st.first) { st.cur = target; st.first = false; }
      st.cur += (target - st.cur) * (reduce ? 1 : 1 - Math.exp(-dt / 0.12));
      if (Math.abs(target - st.cur) < 0.0004) st.cur = target;
      if (Math.abs(st.cur - st.pSet) > 0.0002) {
        st.pSet = st.cur;
        root.style.setProperty("--p", st.cur.toFixed(4));
      }
      const e = smooth(st.cur);

      const p = ptr.current;
      const km = 1 - Math.exp(-dt / 0.35);
      st.mx += ((p.inside ? p.nx : 0) - st.mx) * km;
      st.my += ((p.inside ? p.ny : 0) - st.my) * km;
      st.boost += ((focusRef.current ? 1 : 0) - st.boost) * (1 - Math.exp(-dt / 0.5));
      if (pulseReq.current) {
        pulseReq.current = false;
        st.pulses.push(now);
        if (st.pulses.length > 3) st.pulses.shift();
      }
      if (W === 0 || H === 0) {
        if (!reduce && visible) raf = requestAnimationFrame(frame);
        return;
      }

      const rootTop = root.getBoundingClientRect().top;

      /* layout of the system */
      const stacked = !desk.matches; // phones and tablets: system on top, quote below
      let gx: number, gy: number, Rg: number;
      const sysEl = sysRef.current;
      if (stacked && sysEl) {
        const sb = sysEl.getBoundingClientRect();
        const top = sb.top - rootTop;
        gx = W / 2 + st.mx * -14;
        gy = top + sb.height / 2 + st.my * -10;
        /* fit the tilted orbit inside the reserved box: ~0.96R wide, ~0.5R tall */
        Rg = clamp(Math.min((W / 2 - 14) / 0.96, (sb.height / 2 - 8) / 0.5), 110, 560) * (0.78 + 0.22 * e);
      } else {
        gx = W * (W < 700 ? 0.68 : 0.74) + st.mx * -14;
        gy = H * 0.46 + st.my * -10;
        Rg = clamp(Math.min(W * 0.5, H * 0.62), 150, 560) * (0.78 + 0.22 * e);
      }
      const fade = 0.25 + 0.75 * e;
      const sunR = clamp(Rg * 0.06, 10, 27) * (1 + 0.1 * st.boost);

      /* hover: nearest planet from the last frame's positions */
      let hov = -1;
      if (p.inside) {
        let best = 1e9;
        st.pos.forEach((q, i) => {
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < Math.max(q.r + 12, 18) && d < best) { best = d; hov = i; }
        });
      }
      st.hover = hov;
      root.style.cursor = hov >= 0 ? "pointer" : "";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      const rel = -rootTop;

      /* stars */
      for (const s of STARS) {
        const par = 0.03 + s.z * 0.12;
        const X = s.x * W - st.mx * 60 * par * 8;
        const Y = (((s.y * H + rel * par) % H) + H) % H;
        const a = (0.25 + 0.6 * s.z) * (reduce ? 1 : 0.8 + 0.2 * Math.sin(t * (0.6 + s.z) + s.ph));
        ctx.fillStyle = `rgba(${ir},${a.toFixed(3)})`;
        const z = 0.9 + s.z * 1.3;
        ctx.fillRect(X, Y, z, z);
      }

      /* blinking stars */
      for (const w of TWINK) {
        const a = reduce ? 0.7 : 0.1 + 0.9 * (0.5 + 0.5 * Math.sin(t * w.sp + w.ph));
        const X = w.x * W - st.mx * w.z * 40;
        const Y = (((w.y * H + rel * w.z * 0.12) % H) + H) % H;
        ctx.fillStyle = `rgba(${ir},${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(X, Y, w.s, 0, TAU);
        ctx.fill();
        if (w.s > 1.6 && a > 0.7) {
          ctx.fillStyle = `rgba(${ir},${(a * 0.12).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(X, Y, w.s * 3.2, 0, TAU);
          ctx.fill();
        }
      }
      for (const sp of SPARKS) {
        const k = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * 1.6 + sp.d);
        ctx.save();
        ctx.translate(sp.x * W - st.mx * 20, sp.y * H);
        ctx.scale(sp.s * k, sp.s * k);
        ctx.globalAlpha = (0.35 + 0.65 * k) * clamp(fade + 0.2);
        ctx.fillStyle = "#FF7A3D";
        ctx.fill(SPARK);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      /* constellations */
      const u = Math.min(W, H);
      for (const c of CONSTS) {
        const ox = c.x * W - st.mx * 10;
        const oy = c.y * H;
        const sz = c.w * u;
        const P = c.pts.map(([px, py]) => [ox + px * sz, oy + py * sz]);
        ctx.setLineDash([2, 6]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${ir},${(0.4 + 0.15 * Math.sin(t * 1.3 + c.x * 9)).toFixed(3)})`;
        ctx.beginPath();
        for (const [a, b] of c.edges) {
          ctx.moveTo(P[a][0], P[a][1]);
          ctx.lineTo(P[b][0], P[b][1]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        P.forEach(([X, Y], k) => {
          const big = k % 3 === 0;
          const tw = reduce ? 1 : 0.12 + 0.88 * (0.5 + 0.5 * Math.sin(t * (1.1 + k * 0.45) + k * 1.7));
          ctx.fillStyle = `rgba(${ir},${tw.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(X, Y, big ? 2.6 : 1.7, 0, TAU);
          ctx.fill();
          if (big) {
            ctx.save();
            ctx.translate(X, Y);
            ctx.scale(0.8 * tw, 0.8 * tw);
            ctx.globalAlpha = tw;
            ctx.fillStyle = "#FF7A3D";
            ctx.fill(SPARK);
            ctx.restore();
          }
        });
      }

      /* an occasional shooting star */
      if (!reduce) {
        if (!st.shoot && now > st.next) st.shoot = { x: W * (0.35 + Math.random() * 0.55), y: H * (0.04 + Math.random() * 0.2), born: now };
        if (st.shoot) {
          const age = (now - st.shoot.born) / 1100;
          if (age >= 1) {
            st.shoot = null;
            st.next = now + 8000 + Math.random() * 8000;
          } else {
            const hx = st.shoot.x - 400 * age;
            const hy = st.shoot.y + 140 * age;
            const lg = ctx.createLinearGradient(hx, hy, hx + 90, hy - 30);
            lg.addColorStop(0, `rgba(${ir},${(1 - age).toFixed(2)})`);
            lg.addColorStop(1, `rgba(${ir},0)`);
            ctx.strokeStyle = lg;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(hx + 90, hy - 30);
            ctx.stroke();
          }
        }
      }

      /* orbits */
      ctx.lineCap = "round";
      ctx.setLineDash([1, 7]);
      PLANETS.forEach((pl, i) => {
        const R = pl.r * Rg;
        const on = i === hov;
        ctx.lineWidth = on ? 1.4 : 1;
        ctx.strokeStyle = on ? "rgba(255,122,61,.85)" : `rgba(${ir},${(0.2 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(gx, gy, R, R * SQ, TILT, 0, TAU);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      /* advance planets (Kepler-ish speeds; hovered planet eases to a stop) */
      st.moon += dt * 0.7;
      PLANETS.forEach((pl, i) => {
        st.slow[i] += ((i === hov ? 1 : 0) - st.slow[i]) * (1 - Math.exp(-dt / 0.18));
        if (!reduce) st.ang[i] += dt * 0.09 * pl.per * (1 + 2 * st.boost) * (1 - 0.92 * st.slow[i]);
        const R = pl.r * Rg;
        const x = Math.cos(st.ang[i]) * R;
        const y = Math.sin(st.ang[i]) * R * SQ;
        st.pos[i].x = gx + x * CT - y * ST;
        st.pos[i].y = gy + x * ST + y * CT;
        st.pos[i].r = pl.size * (0.7 + 0.3 * e) * (1 + 0.6 * st.slow[i]);
      });

      const drawPlanet = (i: number) => {
        const pl = PLANETS[i];
        const { x, y, r } = st.pos[i];
        const [cr, cg, cb] = pl.col;
        const dx = gx - x, dy = gy - y, d = Math.hypot(dx, dy) || 1;
        ctx.globalAlpha = clamp(fade + 0.15);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.clip();
        ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        if (pl.bands) for (const [a, b, c] of pl.bands) { ctx.fillStyle = c; ctx.fillRect(x - r, y + a * r, r * 2, (b - a) * r); }
        if (pl.spots) {
          for (const [lon, lat, rad, c] of pl.spots) {
            const L = lon + t * pl.rot; /* the surface turns */
            const cl = Math.cos(L);
            if (cl <= 0.05) continue;
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.ellipse(x + r * Math.cos(lat) * Math.sin(L), y + r * Math.sin(lat), rad * r * cl, rad * r, 0, 0, TAU);
            ctx.fill();
          }
        }
        /* day side faces the sun, night side falls into shadow */
        const sh = ctx.createRadialGradient(x + (dx / d) * r * 0.55, y + (dy / d) * r * 0.55, r * 0.15, x, y, r * 1.3);
        sh.addColorStop(0, "rgba(0,0,0,0)");
        sh.addColorStop(0.55, "rgba(0,0,10,.25)");
        sh.addColorStop(1, "rgba(0,0,12,.88)");
        ctx.fillStyle = sh;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        ctx.restore();
        if (pl.atm) {
          const ag = ctx.createLinearGradient(x + (dx / d) * r, y + (dy / d) * r, x - (dx / d) * r, y - (dy / d) * r);
          ag.addColorStop(0, `rgba(${pl.atm},.75)`);
          ag.addColorStop(0.7, `rgba(${pl.atm},0)`);
          ctx.strokeStyle = ag;
          ctx.lineWidth = Math.max(1.2, r * 0.14);
          ctx.beginPath();
          ctx.arc(x, y, r, 0, TAU);
          ctx.stroke();
        }
        if (pl.name === "Earth") {
          const mx = x + Math.cos(st.moon) * r * 2.7;
          const my = y + Math.sin(st.moon) * r * 1.1;
          ctx.fillStyle = "rgb(200,200,205)";
          ctx.beginPath();
          ctx.arc(mx, my, Math.max(1.2, r * 0.25), 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };
      /* rings: back half is drawn before the planet, front half after */
      const drawRing = (i: number, frontHalf: boolean) => {
        const pl = PLANETS[i];
        if (!pl.ring && !pl.ringV) return;
        const { x, y, r } = st.pos[i];
        const a0 = frontHalf ? 0 : Math.PI;
        const a1 = frontHalf ? Math.PI : TAU;
        ctx.globalAlpha = clamp(fade + 0.15) * (frontHalf ? 0.95 : 0.6);
        if (pl.ring) {
          const rings: [number, number, string][] = [
            [1.45, 2.2, "rgba(200,175,125,.7)"], [1.7, 3.4, "rgba(236,216,168,.85)"],
            [1.98, 1.4, "rgba(110,95,70,.6)"], [2.1, 3, "rgba(220,198,150,.75)"], [2.35, 1.6, "rgba(200,180,135,.55)"],
          ];
          for (const [m, w, c] of rings) {
            ctx.strokeStyle = c;
            ctx.lineWidth = w * (0.6 + r / 20);
            ctx.beginPath();
            ctx.ellipse(x, y, r * m, r * m * 0.3, TILT, a0, a1);
            ctx.stroke();
          }
        } else {
          ctx.strokeStyle = "rgba(190,230,235,.6)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(x, y, r * 1.6, r * 0.35, TILT + Math.PI / 2, a0, a1);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      };

      /* back half of every orbit is behind the sun */
      const front = (i: number) => Math.sin(st.ang[i]) >= 0;
      PLANETS.forEach((_, i) => { if (!front(i)) { drawRing(i, false); drawPlanet(i); drawRing(i, true); } });

      /* the sun */
      const spin = t * 0.05;
      const flick = reduce ? 0 : 0.5 + 0.5 * Math.sin(t * 1.7);

      /* photosphere: limb darkening, turning granulation and sunspots */
      const sr = sunR * (1 + 0.012 * Math.sin(t * 2));
      ctx.globalAlpha = clamp(fade + 0.2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(gx, gy, sr, 0, TAU);
      ctx.clip();
      const sg = ctx.createRadialGradient(gx, gy, 0, gx, gy, sr);
      sg.addColorStop(0, "#FFF7D6");
      sg.addColorStop(0.45, "#FFD66B");
      sg.addColorStop(0.8, "#FF9A2E");
      sg.addColorStop(1, "#D9531A");
      ctx.fillStyle = sg;
      ctx.fillRect(gx - sr, gy - sr, sr * 2, sr * 2);
      for (const c of GRAN) {
        const L = c.lon + spin;
        const cl = Math.cos(L);
        if (cl <= 0.1) continue;
        ctx.fillStyle = c.hot ? `rgba(255,244,180,${(0.32 * cl).toFixed(3)})` : `rgba(205,85,20,${(0.22 * cl).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(gx + sr * Math.cos(c.lat) * Math.sin(L), gy + sr * Math.sin(c.lat), sr * c.rad * cl, sr * c.rad, 0, 0, TAU);
        ctx.fill();
      }
      for (const [lon, lat, size] of SUNSPOTS) {
        const L = lon + spin;
        const cl = Math.cos(L);
        if (cl <= 0.15) continue;
        const px = gx + sr * Math.cos(lat) * Math.sin(L);
        const py = gy + sr * Math.sin(lat);
        ctx.fillStyle = `rgba(150,60,20,${(0.5 * cl).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(px, py, sr * size * 1.6 * cl, sr * size * 1.6, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(60,20,8,${(0.85 * cl).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(px, py, sr * size * cl, sr * size, 0, 0, TAU);
        ctx.fill();
      }
      const vg = ctx.createRadialGradient(gx, gy, sr * 0.55, gx, gy, sr);
      vg.addColorStop(0, "rgba(120,30,0,0)");
      vg.addColorStop(1, "rgba(120,30,0,.45)");
      ctx.fillStyle = vg;
      ctx.fillRect(gx - sr, gy - sr, sr * 2, sr * 2);
      ctx.restore();

      /* chromosphere rim and prominences */
      ctx.strokeStyle = "rgba(255,90,50,.55)";
      ctx.lineWidth = Math.max(1.2, sr * 0.05);
      ctx.beginPath();
      ctx.arc(gx, gy, sr, 0, TAU);
      ctx.stroke();
      [0.9, 3.6, 5.4].forEach((a0, j) => {
        const a = a0 + spin * 0.3;
        const h = sr * (0.26 + 0.14 * Math.sin(t * 0.6 + j * 2) + 0.12 * st.boost + 0.04 * flick);
        const cx = gx + Math.cos(a) * sr;
        const cy = gy + Math.sin(a) * sr;
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(255,110,50,.22)";
        ctx.lineWidth = Math.max(4, sr * 0.14);
        ctx.beginPath();
        ctx.arc(cx, cy, h, a - Math.PI / 2, a + Math.PI / 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,140,70,.85)";
        ctx.lineWidth = Math.max(1.6, sr * 0.06);
        ctx.beginPath();
        ctx.arc(cx, cy, h, a - Math.PI / 2, a + Math.PI / 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      PLANETS.forEach((_, i) => { if (front(i)) { drawRing(i, false); drawPlanet(i); drawRing(i, true); } });

      /* ripple from the sun when a phrase is focused */
      st.pulses = st.pulses.filter((t1) => now - t1 < 1800);
      for (const t1 of st.pulses) {
        const age = (now - t1) / 1800;
        const ease = 1 - Math.pow(1 - age, 3);
        ctx.strokeStyle = `rgba(255,122,61,${((1 - age) * 0.6).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(gx, gy, Rg * 1.1 * ease + sunR, (Rg * 1.1 * ease + sunR) * SQ, TILT, 0, TAU);
        ctx.stroke();
      }

      /* label for the hovered planet */
      if (hov >= 0) {
        const q = st.pos[hov];
        ctx.font = "500 13px ui-sans-serif, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = `rgb(${ir})`;
        ctx.fillText(PLANETS[hov].name, q.x, q.y - q.r - 12);
      }

      if (!reduce && visible) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const schedule = () => { if (alive && !raf) raf = requestAnimationFrame(frame); };
    kick.current = () => (reduce ? frame(performance.now()) : schedule());

    resize();
    readTheme();
    const ro = new ResizeObserver(() => { resize(); kick.current(); });
    ro.observe(root);
    const onTheme = () => { readTheme(); kick.current(); };
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", onTheme);
    desk.addEventListener("change", onTheme);
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) schedule();
    }, { rootMargin: "100px" });
    io.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    frame(performance.now());

    return () => {
      alive = false;
      kick.current = () => {};
      ro.disconnect(); io.disconnect(); mo.disconnect();
      mq.removeEventListener("change", onTheme);
      desk.removeEventListener("change", onTheme);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const setPtr = (e: ReactPointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const p = ptr.current;
    p.x = e.clientX - r.left;
    p.y = e.clientY - r.top;
    p.nx = p.x / r.width - 0.5;
    p.ny = p.y / r.height - 0.5;
    p.inside = true;
    kick.current();
  };
  const onMove = (e: ReactPointerEvent<HTMLElement>) => { if (e.pointerType !== "touch") setPtr(e); };
  const onDown = (e: ReactPointerEvent<HTMLElement>) => { if (e.pointerType === "touch") setPtr(e); };
  const onLeave = () => {
    const p = ptr.current;
    p.inside = false;
    p.x = p.y = -1e4;
    kick.current();
  };

  const bind = (k: Key) => ({
    onPointerDown: (e: ReactPointerEvent) => { lastPointer.current = e.pointerType; },
    onPointerEnter: (e: ReactPointerEvent) => { if (e.pointerType === "mouse") setFocus(k); },
    onPointerLeave: (e: ReactPointerEvent) => { if (e.pointerType === "mouse") setFocus((f) => (f === k ? null : f)); },
    onClick: () => { if (lastPointer.current !== "mouse") setFocus((f) => (f === k ? null : k)); },
  });

  return (
    <main>
      <section
        ref={rootRef}
        id="quote-section"
        className="s px-4 py-24 sm:px-8 sm:py-32 md:px-12 lg:px-16 xl:px-20"
        data-focus={focus ?? undefined}
        onPointerMove={onMove}
        onPointerDown={onDown}
        onPointerLeave={onLeave}
        onCopy={(e) => e.preventDefault()}
        onCut={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        <style>{CSS}</style>
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />

        <div className="relative z-10 mx-auto grid w-full gap-x-14 lg:grid-cols-12">
          {/* mobile / tablet only: empty space where the canvas draws the solar system (above the quote) */}
          <div
            ref={sysRef}
            aria-hidden="true"
            className="mb-8 lg:hidden"
            style={{ height: "clamp(210px, 58vw, 460px)" }}
          />

          <div ref={colRef} className="min-w-0 lg:col-span-7 lg:col-start-1">
            <p className="mb-10 flex items-center gap-3 text-sm font-medium tracking-wide sm:mb-14" style={{ color: "var(--accent)" }}>
              <span aria-hidden="true" className="h-px w-8" style={{ background: "var(--accent)" }} />
              Design philosophy
            </p>

            <figure>
              <blockquote
                className="s-quote font-medium tracking-tight"
                style={{ fontSize: "clamp(2rem, 3vw + 1rem, 3.75rem)", lineHeight: 1.12 }}
              >
                {RUNS.map((run, ri) => {
                  const words = run.words.flatMap((word, j) => {
                    const i = run.start + j;
                    const el = (
                      <span
                        key={i}
                        className="s-w"
                        data-hot={word.hot ? "" : undefined}
                        data-on={word.k && focus === word.k ? "" : undefined}
                        style={{ "--i": i } as CSSProperties}
                      >
                        {word.w}
                      </span>
                    );
                    return j < run.words.length - 1 ? [el, " "] : [el];
                  });
                  const gap = ri < RUNS.length - 1 ? " " : null;
                  return run.k ? (
                    <span key={ri}>
                      <span
                        className="s-phrase"
                        data-on={focus === run.k ? "" : undefined}
                        style={{ "--s": run.start, "--len": run.words.length + 3 } as CSSProperties}
                        {...bind(run.k)}
                      >
                        {words}
                      </span>
                      {gap}
                    </span>
                  ) : (
                    <span key={ri}>{words}{gap}</span>
                  );
                })}
              </blockquote>
            </figure>
          </div>
        </div>
      </section>
    </main>
  );
}