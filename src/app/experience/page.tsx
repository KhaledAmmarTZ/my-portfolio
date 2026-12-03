"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";
import { ArrowUpRight, Check, Copy, Minus, Pause, Play, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";

/* ================================================================== */
/*  THEME  (same tokens as the skills page; move to globals.css later) */
/*  Page background and base text color come from globals.css          */
/*  (--background / --foreground). Accent is orange #FF7A3D; in light  */
/*  mode, orange TEXT uses the darker #B8470F for contrast.            */
/* ================================================================== */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600;700&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

.sk{
  --bg:var(--background); --paper:#F7F8F4; --fg:var(--foreground);
  --muted:rgba(11,11,15,.72); --faint:rgba(11,11,15,.55);
  --line:rgba(11,11,15,.22); --accent:#FF7A3D; --accent-text:#B8470F; --on-accent:#0B0B0F; --ring:#2E6F5E;
  color:var(--fg);
  font-family:'Schibsted Grotesk',ui-sans-serif,system-ui,sans-serif;
}
@media (prefers-color-scheme: dark){
  .sk{
    --paper:#0E1A2A;
    --muted:rgba(240,247,255,.72); --faint:rgba(240,247,255,.55);
    --line:rgba(240,247,255,.2); --accent:#FF7A3D; --accent-text:#FF7A3D; --on-accent:#0B0B0F; --ring:#BFE3C8;
  }
}
.sk-display{font-family:'Familjen Grotesk',ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.04em;line-height:.98}
.sk-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.sk-fg{color:var(--fg)} .sk-muted{color:var(--muted)} .sk-faint{color:var(--faint)} .sk-accent{color:var(--accent-text)}
.sk-bdr{border-color:var(--line)}
.sk-line-bg{background:var(--line)}
.sk-accent-bg{background:var(--accent)}
.sk-paper{background:var(--paper)}
.sk-link:focus-visible,.sk-btn:focus-visible{outline:2px solid var(--fg);outline-offset:3px}
.sk-night{--bg:#050E1A;--fg:#E7EAE3;--muted:rgba(231,234,227,.72);--faint:rgba(231,234,227,.55);--line:rgba(231,234,227,.22);--accent-text:#FF7A3D;
  background:#050E1A;color:#E7EAE3}
.sk-hot{--fg:#0B0B0F;--line:rgba(11,11,15,.35);background:#FF7A3D;color:#0B0B0F}
`;

/* ================================================================== */
/*  DATA  (from the CV). Months are counted from Jan 2022.             */
/*  end is exclusive. Items with only a year in the CV span that year. */
/* ================================================================== */

const START_YEAR = 2022;
const TOTAL = 60; // months shown. Must be a multiple of 12 (60 = Jan 2022 to Dec 2026, 72 = to Dec 2027)
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (m: number) => `${MONTHS[m % 12]} ${START_YEAR + Math.floor(m / 12)}`;

const tracks = ["Degree", "Thesis", "Work", "Projects", "Certificates"];
const trackFill = ["var(--fg)", "var(--ring)", "var(--accent)", "#7FB8A4", "var(--paper)"];

type Item = {
  id: string;
  track: number;
  start: number;
  end: number;
  title: string;
  org: string;
  when: string;
  points: string[];
  tags: string[];
  chip?: string; // optional: adds a "Jump to" button with this label
};

// ADD NEW EXPERIENCE HERE: copy one object, change the months, track and text.
// start/end are months counted from Jan 2022 (Jan 2022 = 0, end is exclusive).
const items: Item[] = [
  {
    id: "degree",
    track: 0,
    start: 0,
    end: 60,
    title: "B.Sc. in Computer Science and Engineering",
    org: "Premier University Chittagong",
    when: "2022 – 2026",
    points: ["CGPA 3.46 out of 4.00."],
    tags: [],
  },
  {
    id: "thesis",
    chip: "Thesis",
    track: 1,
    start: 48,
    end: 60,
    title: "Thesis: fault detection in algorithm flowcharts",
    org: "Premier University Chittagong",
    when: "2026",
    points: [
      "Built EACF, an ensemble that finds six kinds of visual faults in flowcharts, including handwritten ones.",
      "Annotated an 840-image benchmark and compared five detectors.",
    ],
    tags: ["Python", "PyTorch", "Ultralytics"],
  },
  {
    id: "nexgenix",
    chip: "NexGenix",
    track: 2,
    start: 46,
    end: 50,
    title: "UI/UX Designer Intern",
    org: "NexGenix Ltd., IT Business Incubator, CUET",
    when: "Nov 2025 – Feb 2026",
    points: [
      "Designed 6 web and mobile apps in Figma, from wireframes to prototypes.",
      "Made 70+ mockups for mobile, tablet, laptop and desktop.",
      "Ran user research and A/B tests to check design decisions.",
      "Worked with developers to turn designs into an MVP.",
    ],
    tags: ["Figma", "User research", "A/B testing", "Responsive"],
  },
  {
    id: "aspire",
    chip: "Aspire",
    track: 3,
    start: 47,
    end: 49,
    title: "Aspire Internship Program website",
    org: "NexGenix Ltd. · Lead UI/UX Designer",
    when: "Dec 2025 – Jan 2026",
    points: [
      "Designed 20+ screens for the program's website.",
      "Set the visual direction and kept the site consistent.",
    ],
    tags: ["Figma", "User flows", "Prototyping"],
  },
  {
    id: "natureverse",
    chip: "NatureVerse",
    track: 3,
    start: 54,
    end: 57,
    title: "NatureVerse",
    org: "Mobile app for novice farmers · Lead UI/UX Designer",
    when: "Jul 2026 – Sep 2026",
    points: [
      "Designed crop recommendations from soil data (N, P, K, pH).",
      "Designed the flows for AI crop disease detection.",
      "Helped prepare datasets and train the models behind it.",
    ],
    tags: ["Figma", "Mobile", "AI features", "Datasets"],
  },
  {
    id: "cert-ux",
    track: 4,
    start: 36,
    end: 48,
    title: "User Experience (UX Design)",
    org: "EDGE Project, Bangladesh Computer Council, ICT Division",
    when: "2025",
    points: ["Certificate."],
    tags: [],
  },
  {
    id: "cert-aspire",
    track: 4,
    start: 48,
    end: 60,
    title: "Aspire Internship Program",
    org: "PDA, held at ITBI, CUET",
    when: "2026",
    points: ["Certificate."],
    tags: [],
  },
];

const stats = [
  { to: 6, suffix: "", label: "web and mobile apps designed in Figma" },
  { to: 70, suffix: "+", label: "mockups across mobile, tablet, laptop and desktop" },
  { to: 20, suffix: "+", label: "screens for the Aspire Internship website" },
];

const languages = [
  { name: "Bangla", level: 4, label: "Native" },
  { name: "English", level: 3, label: "Intermediate" },
  { name: "Hindi", level: 2, label: "Conversational" },
];

/* ================================================================== */
/*  HERO: a timeline you can scrub, like an editor                     */
/* ================================================================== */

/* ----- HERO TEXT: change the heading and paragraph here ----- */
const HERO = {
  title: "My experience, month by month.",
  text: "Study, work and projects on one timeline. Move the playhead to see what I was doing in any month.",
};

const ROW = 44;
const RULER = 34;

function Timeline() {
  const reduce = useReducedMotion();
  const t = useMotionValue(47.5);
  const [m, setM] = useState(47);
  const [playing, setPlaying] = useState(false);
  const lane = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  useMotionValueEvent(t, "change", (v) => {
    const n = Math.min(TOTAL - 1, Math.max(0, Math.floor(v)));
    setM((prev) => (prev === n ? prev : n));
  });

  const left = useTransform(t, (v) => `${(v / TOTAL) * 100}%`);

  const stop = () => {
    anim.current?.stop();
    setPlaying(false);
  };

  const setFromX = (x: number) => {
    if (!lane.current) return;
    const r = lane.current.getBoundingClientRect();
    t.set(Math.min(TOTAL - 0.001, Math.max(0, ((x - r.left) / r.width) * TOTAL)));
  };

  const togglePlay = () => {
    if (playing) return stop();
    if (t.get() > TOTAL - 2) t.set(0);
    setPlaying(true);
    anim.current = animate(t, TOTAL - 0.001, {
      duration: (TOTAL - t.get()) * (reduce ? 0.12 : 0.3),
      ease: "linear",
      onComplete: () => setPlaying(false),
    });
  };

  const jump = (it: Item) => {
    stop();
    anim.current = animate(t, (it.start + it.end) / 2, { duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] });
  };

  useEffect(() => () => anim.current?.stop(), []);

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) return;
    e.preventDefault();
    stop();
    const n = k === "Home" ? 0 : k === "End" ? TOTAL - 1 : Math.min(TOTAL - 1, Math.max(0, m + (k === "ArrowRight" ? 1 : -1)));
    t.set(n + 0.5);
  };

  const active = items.filter((it) => it.start <= m && m < it.end);
  const flagShift = m > TOTAL - 10 ? "-100%" : m < 8 ? "0%" : "-50%";

  return (
    <div>
      {/* controls */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={togglePlay}
          className="sk-link inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 text-sm font-semibold"
          style={{ borderColor: "var(--fg)", background: playing ? "var(--accent)" : "var(--paper)", color: playing ? "#0B0B0F" : "var(--fg)" }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? "Pause" : "Play 2022 to 2026"}
        </button>
        <p className="hidden text-sm sk-faint sm:block">Drag anywhere on the tracks, or use the arrow keys.</p>
      </div>

      {/* jump chips */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-sm sk-faint">Jump to</span>
        {items.filter((it) => it.chip).map((it) => {
          const on = it.start <= m && m < it.end;
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => jump(it)}
              className="sk-link rounded-full border-2 px-3 py-1 text-xs font-semibold sm:text-sm"
              style={{ borderColor: "var(--fg)", background: on ? "var(--accent)" : "var(--paper)", color: on ? "#0B0B0F" : "var(--fg)" }}
            >
              {it.chip}
            </button>
          );
        })}
      </div>

      {/* editor */}
      <div
        className="sk-paper flex overflow-hidden rounded-xl border-2"
        style={{ borderColor: "var(--fg)", boxShadow: "8px 8px 0 var(--fg)" }}
      >
        {/* track names */}
        <div className="w-21.5 shrink-0 border-r-2 sm:w-30" style={{ borderColor: "var(--fg)" }}>
          <div style={{ height: RULER }} className="border-b sk-bdr" />
          {tracks.map((n) => (
            <div
              key={n}
              style={{ height: ROW }}
              className="flex items-center border-b px-3 text-xs font-semibold last:border-b-0 sk-bdr sm:text-sm"
            >
              {n}
            </div>
          ))}
        </div>

        {/* lanes */}
        <div
          ref={lane}
          role="slider"
          tabIndex={0}
          aria-label="Timeline position"
          aria-valuemin={0}
          aria-valuemax={TOTAL - 1}
          aria-valuenow={m}
          aria-valuetext={fmt(m)}
          onKeyDown={onKey}
          onPointerDown={(e) => {
            stop();
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            setFromX(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && setFromX(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          className="relative flex-1 cursor-ew-resize outline-none focus-visible:outline focus-visible:-outline-offset-4 focus-visible:outline-(--accent)"
          style={{ touchAction: "pan-y" }}
        >
          {/* ruler */}
          <div style={{ height: RULER }} className="relative border-b sk-bdr">
            {Array.from({ length: TOTAL / 12 }, (_, y) => y).map((y) => (
              <span
                key={y}
                className="sk-mono absolute top-0 flex h-full items-center border-l pl-1.5 text-[10px] sk-bdr sk-faint sm:text-xs"
                style={{ left: `${((y * 12) / TOTAL) * 100}%` }}
              >
                {START_YEAR + y}
              </span>
            ))}
          </div>

          {/* rows */}
          {tracks.map((n, r) => (
            <div key={n} style={{ height: ROW }} className="relative border-b last:border-b-0 sk-bdr">
              {items
                .filter((it) => it.track === r)
                .map((it) => {
                  const on = it.start <= m && m < it.end;
                  return (
                    <span
                      key={it.id}
                      className="absolute top-2 h-7 rounded-md border-[1.5px] transition-shadow"
                      style={{
                        left: `${(it.start / TOTAL) * 100}%`,
                        width: `${((it.end - it.start) / TOTAL) * 100}%`,
                        background: trackFill[r],
                        borderColor: "var(--fg)",
                        boxShadow: on ? "3px 3px 0 var(--fg)" : "none",
                        opacity: on ? 1 : 0.55,
                      }}
                    />
                  );
                })}
            </div>
          ))}

          {/* playhead */}
          <motion.div
            aria-hidden
            style={{ left, background: "var(--accent)", borderColor: "var(--fg)" }}
            className="pointer-events-none absolute inset-y-0 z-10 w-1.25 -translate-x-1/2 border-x"
          >
            <span
              className="sk-mono absolute top-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-medium sm:text-xs"
              style={{ background: "var(--accent)", color: "#0B0B0F", border: "1px solid var(--fg)", transform: `translateX(${flagShift})` }}
            >
              {fmt(m)}
            </span>
          </motion.div>
        </div>
      </div>

      {/* what was happening */}
      <div className="mt-10 grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-10">
        <div>
          <p className="text-sm sk-faint">What I was doing in</p>
          <p className="sk-display mt-2 text-5xl font-bold sm:text-6xl" aria-live="polite">
            {fmt(m)}
          </p>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {active.map((it) => (
            <motion.li
              key={it.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="sk-paper rounded-xl border-2 p-5"
              style={{ borderColor: "var(--fg)" }}
            >
              <div className="flex items-center gap-2 text-xs sk-faint">
                <span className="h-2.5 w-2.5 rounded-sm border" style={{ background: trackFill[it.track], borderColor: "var(--fg)" }} />
                {tracks[it.track]} · {it.when}
              </div>
              <h3 className="sk-display mt-3 text-xl font-semibold">{it.title}</h3>
              <p className="mt-1 text-sm sk-muted">{it.org}</p>
              <ul className="mt-3 space-y-1.5 text-sm leading-6 sk-muted">
                {it.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {it.tags.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {it.tags.map((g) => (
                    <li key={g} className="rounded-md border px-2 py-0.5 text-xs sk-bdr">
                      {g}
                    </li>
                  ))}
                </ul>
              )}
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  NEXGENIX: numbers that count up                                    */
/* ================================================================== */

function CountUp({ to, suffix }: { to: number; suffix: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [n, setN] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);

  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

/* ================================================================== */
/*  EDUCATION helpers                                                  */
/* ================================================================== */

function Segments({ level }: { level: number }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {[1, 2, 3, 4].map((n) => (
        <span key={n} className="h-2 w-7" style={{ background: n <= level ? "var(--fg)" : "var(--line)" }} />
      ))}
    </div>
  );
}

/* ================================================================== */
/*  SCREEN SIZES: the same screen reflowing, like the 70+ mockups      */
/* ================================================================== */

const SIZES = [
  { id: "mobile", label: "Mobile", w: 300, cols: "grid-cols-1" },
  { id: "tablet", label: "Tablet", w: 520, cols: "grid-cols-2" },
  { id: "laptop", label: "Laptop", w: 760, cols: "grid-cols-3" },
  { id: "desktop", label: "Desktop", w: 1040, cols: "grid-cols-3" },
];

function ScreenSizes() {
  const [i, setI] = useState(0);
  const s = SIZES[i];
  const stats: [string, number][] = [
    ["Nitrogen", 72],
    ["Phosphorus", 38],
    ["Potassium", 55],
    ["pH", 64],
  ];

  return (
    <div>
      <div role="radiogroup" aria-label="Screen size" className="flex flex-wrap items-center gap-2">
        {SIZES.map((z, k) => (
          <button
            key={z.id}
            type="button"
            role="radio"
            aria-checked={k === i}
            onClick={() => setI(k)}
            className="sk-link rounded-lg border-2 px-4 py-2 text-sm font-semibold"
            style={{ borderColor: "var(--fg)", background: k === i ? "var(--accent)" : "var(--paper)", color: k === i ? "#0B0B0F" : "var(--fg)" }}
          >
            {z.label}
          </button>
        ))}
        <span className="sk-mono ml-auto text-xs sk-faint">{s.w}px wide</span>
      </div>

      <div className="mt-8 pb-2 pr-2">
        <div className="mx-auto transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: s.w, maxWidth: "100%" }}>
          <div className="sk-paper rounded-xl border-2 p-4 sm:p-5" style={{ borderColor: "var(--fg)", boxShadow: "8px 8px 0 var(--fg)" }}>
            <div className="mb-4 flex items-center justify-between">
              <p className="sk-display text-xl font-semibold">Soil report</p>
              {i >= 2 && (
                <p className="hidden gap-4 text-xs sk-muted sm:flex">
                  <span>Fields</span>
                  <span>Crops</span>
                  <span>Scan</span>
                </p>
              )}
            </div>
            <div className={`grid gap-3 ${s.cols}`}>
              {stats.map(([k, v]) => (
                <div key={k} className="rounded-lg border p-3 sk-bdr">
                  <p className="text-xs sk-faint">{k}</p>
                  <p className="sk-display mt-1 text-2xl font-semibold">{k === "pH" ? (v / 10).toFixed(1) : `${v}%`}</p>
                  <span className="mt-2 block h-1.5 rounded-full sk-line-bg">
                    <span className="block h-1.5 rounded-full" style={{ width: `${v}%`, background: "var(--ring)" }} />
                  </span>
                </div>
              ))}
              <div className={`sk-accent-bg rounded-lg p-3 ${i >= 2 ? "col-span-2" : ""}`} style={{ color: "#0B0B0F" }}>
                <p className="text-xs">Best crop</p>
                <p className="sk-display mt-1 text-3xl font-bold">Maize</p>
              </div>
              <div className="flex items-center justify-center rounded-lg border-2 p-3 text-sm font-semibold" style={{ borderColor: "var(--fg)" }}>
                Scan a leaf
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PROJECTS I LED: accordion                                          */
/* ================================================================== */

function LedProjects() {
  const reduce = useReducedMotion();
  const led = items.filter((i) => i.track === 3).reverse();
  const [open, setOpen] = useState<string | null>("natureverse");

  return (
    <div className="border-t-2" style={{ borderColor: "var(--fg)" }}>
      {led.map((p) => {
        const isOpen = open === p.id;
        return (
          <div key={p.id} className="border-b sk-bdr">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : p.id)}
              className="sk-link flex w-full items-center justify-between gap-6 py-7 text-left"
            >
              <span>
                <span className="sk-display block text-3xl font-semibold sm:text-5xl">{p.title}</span>
                <span className="mt-3 block text-sm sk-muted">
                  {p.when} · {p.org}
                </span>
              </span>
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2"
                style={{ borderColor: "var(--fg)", background: isOpen ? "var(--accent)" : "transparent", color: isOpen ? "#0B0B0F" : "var(--fg)" }}
              >
                {isOpen ? <Minus size={18} /> : <Plus size={18} />}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-6 pb-8 md:grid-cols-[1.4fr_1fr]">
                    <ul className="space-y-3 text-base leading-7 sk-muted">
                      {p.points.map((pt) => (
                        <li key={pt} className="flex gap-3">
                          <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full sk-accent-bg" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <ul className="flex flex-wrap content-start gap-2">
                      {p.tags.map((g) => (
                        <li key={g} className="rounded-md border px-2.5 py-1 text-xs sk-bdr">
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/*  THESIS RESULTS: pick a bar                                         */
/* ================================================================== */

const results = [
  { id: "single", label: "Best single detector", v: 0.435, note: "The strongest of the five detectors I compared, used on its own." },
  { id: "eacf", label: "EACF (cross-fitted)", v: 0.4628, note: "My method. It anchors each fault class on its most reliable model, and it beats every single detector." },
  { id: "vote", label: "Confidence-weighted voting", v: 0.4841, note: "A simpler ensemble that still scored higher than EACF. EACF's edge over simple voting needs confirming on an independent validation set." },
];

function ThesisChart() {
  const reduce = useReducedMotion();
  const [sel, setSel] = useState(1);
  const r = results[sel];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <div role="radiogroup" aria-label="Thesis results, mAP@0.5:0.95" className="space-y-4">
        {results.map((x, k) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={k === sel}
            onClick={() => setSel(k)}
            className="sk-link block w-full text-left"
          >
            <span className="flex items-baseline justify-between text-sm">
              <span className={k === sel ? "font-semibold" : "sk-muted"}>{x.label}</span>
              <span className="sk-mono">{x.v.toFixed(4)}</span>
            </span>
            <span className="mt-2 block h-9 rounded-md border-2" style={{ borderColor: "var(--fg)" }}>
              <motion.span
                initial={reduce ? false : { width: 0 }}
                whileInView={{ width: `${(x.v / 0.5) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: k * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="block h-full rounded-[3px]"
                style={{ background: k === sel ? "var(--accent)" : "var(--line)", width: reduce ? `${(x.v / 0.5) * 100}%` : undefined }}
              />
            </span>
          </button>
        ))}
        <p className="sk-mono pt-2 text-xs sk-faint">mAP@0.5:0.95, scale 0 to 0.5. Higher is better.</p>
      </div>

      <div className="rounded-xl border-2 p-6" style={{ borderColor: "var(--fg)" }} aria-live="polite">
        <p className="text-sm sk-faint">{r.label}</p>
        <p className="sk-display sk-accent mt-2 text-6xl font-bold">{r.v.toFixed(4)}</p>
        <p className="mt-4 text-base leading-7 sk-muted">{r.note}</p>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  FIND ME: copy the email with one click                             */
/* ================================================================== */

const EMAIL = "khaledammartz@gmail.com";

function FindMe() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const rows = [
    { k: "LinkedIn", v: "khaled-ammar-a66a94340", href: "https://www.linkedin.com/in/khaled-ammar-a66a94340" },
    { k: "GitHub", v: "KhaledAmmarTZ", href: "https://github.com/KhaledAmmarTZ" },
  ];

  return (
    <ul className="border-t-2" style={{ borderColor: "var(--fg)" }}>
      <li className="border-b sk-bdr">
        <button type="button" onClick={copy} className="sk-link group flex w-full items-center justify-between gap-4 py-6 text-left">
          <span>
            <span className="block text-sm sk-faint">Email</span>
            <span className="sk-display mt-1 block break-all text-2xl font-semibold sm:text-4xl">{EMAIL}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2 rounded-lg border-2 px-3 py-2 text-sm font-semibold" style={{ borderColor: "var(--fg)", background: copied ? "var(--accent)" : "transparent", color: copied ? "#0B0B0F" : "var(--fg)" }} aria-live="polite">
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy"}
          </span>
        </button>
      </li>
      {rows.map((r) => (
        <li key={r.k} className="border-b sk-bdr">
          <a href={r.href} target="_blank" rel="noopener noreferrer" className="sk-link group flex items-center justify-between gap-4 py-6">
            <span>
              <span className="block text-sm sk-faint">{r.k}</span>
              <span className="sk-display mt-1 block break-all text-2xl font-semibold sm:text-4xl">{r.v}</span>
            </span>
            <ArrowUpRight size={26} className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </a>
        </li>
      ))}
      <li className="py-6 text-sm sk-muted">Based in Chittagong, Bangladesh.</li>
    </ul>
  );
}

/* ================================================================== */
/*  PAGE                                                               */
/* ================================================================== */

export default function ExperiencePage() {
  const reduce = useReducedMotion();
  const cgpa = (3.46 / 4) * 100;

  return (
    <main className="sk min-h-screen overflow-hidden">
      <style>{THEME_CSS}</style>
      <Navbar />

      {/* HERO: timeline */}
      <section>
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:pb-28 lg:pt-36">
          <h1 className="sk-display max-w-3xl text-5xl font-bold sm:text-7xl">{HERO.title}</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 sk-muted">
            {HERO.text}
          </p>

          <div className="mt-12">
            <Timeline />
          </div>
        </div>
      </section>

      {/* NEXGENIX: dark band */}
      <section className="sk-night">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">What I did at NexGenix.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 sk-muted">
            UI/UX Designer Intern, Nov 2025 to Feb 2026, at the NexGenix Ltd. IT Business
            Incubator, CUET.
          </p>

          <dl className="mt-14 grid gap-10 border-t pt-10 sk-bdr md:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sk-display sk-accent text-7xl font-bold sm:text-8xl">
                  <CountUp to={s.to} suffix={s.suffix} />
                </dt>
                <dd className="mt-3 max-w-60 text-sm leading-6 sk-muted">{s.label}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-14 grid gap-x-12 gap-y-6 border-t pt-10 sk-bdr md:grid-cols-2">
            {items
              .find((i) => i.id === "nexgenix")!
              .points.map((p, i) => (
                <li key={p} className="flex gap-4 text-base leading-7 sk-muted">
                  <span className="sk-mono sk-accent text-sm">0{i + 1}</span>
                  {p}
                </li>
              ))}
          </ul>
        </div>
      </section>

      {/* SCREEN SIZES */}
      <section>
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">One design, four screen sizes.</h2>

          <div className="mt-12">
            <ScreenSizes />
          </div>
        </div>
      </section>

      {/* PROJECTS I LED */}
      <section className="border-t-2" style={{ borderColor: "var(--fg)" }}>
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">Two projects I led.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 sk-muted">
            Open a project to see what I did in it.
          </p>
          <div className="mt-12">
            <LedProjects />
          </div>
        </div>
      </section>

      {/* THESIS RESULTS: dark band */}
      <section className="sk-night">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">What the thesis results show.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 sk-muted">
            Automated Fault Detection and Localization in Algorithm Flowchart. Tap a bar to
            read what it means.
          </p>
          <div className="mt-12">
            <ThesisChart />
          </div>
        </div>
      </section>

      {/* EDUCATION */}
      <section>
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">Degree, thesis and certificates.</h2>

          <div className="mt-14 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            {/* degree */}
            <div className="sk-paper rounded-xl border-2 p-6 sm:p-8" style={{ borderColor: "var(--fg)" }}>
              <p className="text-sm sk-faint">2022 – 2026 · Premier University Chittagong</p>
              <h3 className="sk-display mt-3 text-3xl font-semibold">B.Sc. in Computer Science and Engineering</h3>

              <div className="mt-8">
                <div className="flex items-baseline justify-between">
                  <p className="text-sm sk-muted">CGPA</p>
                  <p className="sk-display text-4xl font-bold">
                    3.46 <span className="text-lg font-medium sk-faint">/ 4.00</span>
                  </p>
                </div>
                <div className="mt-3 h-3 rounded-full sk-line-bg" role="img" aria-label="CGPA 3.46 out of 4.00">
                  <motion.span
                    initial={reduce ? false : { width: 0 }}
                    whileInView={{ width: `${cgpa}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    className="sk-accent-bg block h-3 rounded-full"
                    style={reduce ? { width: `${cgpa}%` } : undefined}
                  />
                </div>
              </div>

              <div className="mt-8 border-t pt-6 sk-bdr">
                <p className="text-sm sk-faint">Thesis</p>
                <p className="mt-2 text-lg leading-7">Automated Fault Detection and Localization in Algorithm Flowchart</p>
              </div>
            </div>

            {/* certificates + languages */}
            <div className="flex flex-col gap-6">
              {items
                .filter((i) => i.track === 4)
                .map((c) => (
                  <div
                    key={c.id}
                    className="relative rounded-xl border-2 border-dashed p-6"
                    style={{ borderColor: "var(--fg)" }}
                  >
                    <p className="text-sm sk-accent">Certificate · {c.when}</p>
                    <h3 className="sk-display mt-2 text-2xl font-semibold">{c.title}</h3>
                    <p className="mt-2 text-sm leading-6 sk-muted">{c.org}</p>
                  </div>
                ))}

              <div className="rounded-xl border-2 p-6" style={{ borderColor: "var(--fg)" }}>
                <h3 className="sk-display text-2xl font-semibold">Languages</h3>
                <ul className="mt-4 divide-y sk-bdr">
                  {languages.map((l) => (
                    <li key={l.name} className="flex items-center justify-between gap-3 py-3 sk-bdr" role="img" aria-label={`${l.name}, ${l.label}`}>
                      <span className="text-sm">{l.name}</span>
                      <span className="flex items-center gap-3">
                        <Segments level={l.level} />
                        <span className="w-24 text-xs sk-muted">{l.label}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FIND ME */}
      <section className="border-t-2" style={{ borderColor: "var(--fg)" }}>
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">Where to find me.</h2>
          <div className="mt-12">
            <FindMe />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="sk-hot">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-3xl text-5xl font-bold sm:text-7xl">Let&apos;s talk about your project.</h2>
          <p className="mt-6 max-w-md text-lg leading-8">See the work first, or write to me directly.</p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="sk-link group inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: "#0B0B0F", color: "#F0F7FF" }}
            >
              Get in touch
              <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/projects"
              className="sk-link inline-flex items-center justify-center rounded-lg border-2 px-6 py-3.5 text-sm font-semibold"
              style={{ borderColor: "#0B0B0F" }}
            >
              View projects
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}