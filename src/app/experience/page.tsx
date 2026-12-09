"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
import {
  EMAIL,
  HERO,
  INITIAL_MONTH,
  LOCATION,
  MONTHS,
  START_YEAR,
  TOTAL,
  TRACK,
  education,
  fmt,
  items,
  languages,
  links,
  nexgenix,
  soilStats,
  thesis,
  tracks,
  type Item,
} from "@/data/experience";

/* ================================================================== */
/*  THEME  (design only. All content lives in src/data/experience.ts)  */
/*  Flat on purpose: borders and solid fills, no shadows, blur or      */
/*  gradients. Orange accent #FF7A3D; orange TEXT in light mode is     */
/*  the darker #B8470F for contrast.                                   */
/* ================================================================== */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600;700&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

.sk{
  --bg:var(--background); --paper:#F7F8F4; --fg:var(--foreground);
  --muted:rgba(11,11,15,.72); --faint:rgba(11,11,15,.55);
  --line:rgba(11,11,15,.22); --accent:#FF7A3D; --accent-text:#B8470F; --ring:#2E6F5E;
  color:var(--fg);
  font-family:'Schibsted Grotesk',ui-sans-serif,system-ui,sans-serif;
}
@media (prefers-color-scheme: dark){
  .sk{
    --paper:#0E1A2A;
    --muted:rgba(240,247,255,.72); --faint:rgba(240,247,255,.55);
    --line:rgba(240,247,255,.2); --accent:#FF7A3D; --accent-text:#FF7A3D; --ring:#BFE3C8;
  }
}
.sk-display{font-family:'Familjen Grotesk',ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.04em;line-height:.98}
.sk-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.sk-muted{color:var(--muted)} .sk-faint{color:var(--faint)} .sk-accent{color:var(--accent-text)}
.sk-bdr{border-color:var(--line)}
.sk-line-bg{background:var(--line)}
.sk-accent-bg{background:var(--accent)}
.sk-paper{background:var(--paper)}
.sk-link:focus-visible{outline:2px solid var(--fg);outline-offset:3px}
.sk-night{--bg:#050E1A;--fg:#E7EAE3;--muted:rgba(231,234,227,.72);--faint:rgba(231,234,227,.55);--line:rgba(231,234,227,.22);--accent-text:#FF7A3D;
  background:#050E1A;color:#E7EAE3}
.sk-hot{--fg:#0B0B0F;--line:rgba(11,11,15,.35);background:#FF7A3D;color:#0B0B0F}
.sk-scroll{scrollbar-width:thin;scrollbar-color:var(--fg) transparent}
`;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * One colour per track, same order as `tracks` in the data file:
 * Degree blue, Thesis violet, Work yellow, Projects green, Certificates pink.
 * All are mid-tones, so dark text (#0B0B0F) reads on them in light and dark mode.
 */
const trackFill = ["#4C7DF0", "#9B6BF2", "#F2C230", "#2FBF8F", "#E8559A"];

/* ================================================================== */
/*  SECTION FRAME: heading on the left, content on the right           */
/* ================================================================== */

function Section({
  title,
  intro,
  tone,
  children,
}: {
  title: string;
  intro?: string;
  tone?: "night";
  children: ReactNode;
}) {
  return (
    <section className={tone === "night" ? "sk-night" : "border-t-2"} style={tone === "night" ? undefined : { borderColor: "var(--fg)" }}>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="sk-display text-4xl font-bold sm:text-5xl">{title}</h2>
            {intro && <p className="mt-5 max-w-sm text-base leading-7 sk-muted">{intro}</p>}
          </div>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </section>
  );
}

/* ================================================================== */
/*  TIMELINE LAYOUT                                                    */
/*  Items on a track are packed into lanes so bars and their labels    */
/*  can never sit on top of each other.                                */
/* ================================================================== */

const MW = 26; // px per month
const LANE = 34; // bar height
const GAP = 6; // gap between lanes
const PAD = 10; // top and bottom padding inside a track
const RULER_YEAR = 28;
const RULER_MONTH = 24;
const RULER = RULER_YEAR + RULER_MONTH + 2; // + 2px bottom border
const CHAR = 7.2; // average label glyph width at 12px semibold
const MARK = 12; // track colour marker inside a bar
const LABEL_GAP = 8;

/** Guards against bad data: at least one month long, never past the end. */
const span = (it: Item) => ({ s: it.start, e: Math.min(TOTAL, Math.max(it.end, it.start + 1)) });
const labelOf = (it: Item) => it.chip ?? it.title;

type Placed = {
  it: Item;
  label: string;
  bx: number; // bar left
  bw: number; // bar width
  side: "in" | "right" | "left";
  lo: number; // occupied left (bar plus outside label)
  hi: number; // occupied right
  lane: number;
};

const layout = tracks.map((name, r) => {
  const list = items
    .filter((it) => it.track === r)
    .map((it) => {
      const { s, e } = span(it);
      const label = labelOf(it);
      const bx = s * MW;
      const bw = (e - s) * MW - 2;
      const lw = label.length * CHAR;
      let side: Placed["side"] = "in";
      let lo = bx;
      let hi = bx + bw;
      if (bw < lw + MARK + 20) {
        if (bx + bw + LABEL_GAP + lw <= TOTAL * MW) {
          side = "right";
          hi = bx + bw + LABEL_GAP + lw;
        } else {
          side = "left";
          lo = bx - LABEL_GAP - lw;
        }
      }
      return { it, label, bx, bw, side, lo, hi };
    })
    .sort((a, b) => a.lo - b.lo);

  const ends: number[] = [];
  const placed: Placed[] = list.map((p) => {
    let lane = ends.findIndex((end) => end + 8 <= p.lo);
    if (lane < 0) lane = ends.length;
    ends[lane] = p.hi;
    return { ...p, lane };
  });
  const lanes = Math.max(1, ends.length);
  return { name, placed, h: PAD * 2 + lanes * LANE + (lanes - 1) * GAP + 1 };
});

/* ================================================================== */
/*  HERO: a timeline you can scrub                                     */
/* ================================================================== */

function Timeline() {
  const reduce = useReducedMotion();
  const t = useMotionValue(INITIAL_MONTH);
  const [m, setM] = useState(Math.floor(INITIAL_MONTH));
  const [playing, setPlaying] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const playingRef = useRef(false);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  useMotionValueEvent(t, "change", (v) => {
    const n = clamp(Math.floor(v), 0, TOTAL - 1);
    setM((prev) => (prev === n ? prev : n));

    /* keep the playhead on screen */
    const sc = scroller.current;
    if (!sc) return;
    const x = v * MW;
    if (playingRef.current) sc.scrollLeft = x - sc.clientWidth / 2;
    else if (x < sc.scrollLeft + 48 || x > sc.scrollLeft + sc.clientWidth - 48) sc.scrollLeft = x - sc.clientWidth / 2;
  });

  useEffect(() => {
    const sc = scroller.current;
    if (sc) sc.scrollLeft = INITIAL_MONTH * MW - sc.clientWidth / 2;
    return () => anim.current?.stop();
  }, []);

  const left = useTransform(t, (v) => `${v * MW}px`);

  const stop = () => {
    anim.current?.stop();
    playingRef.current = false;
    setPlaying(false);
  };

  const setFromX = (x: number) => {
    const el = content.current;
    if (!el) return;
    t.set(clamp((x - el.getBoundingClientRect().left) / MW, 0, TOTAL - 0.001));
  };

  const togglePlay = () => {
    if (playing) return stop();
    if (t.get() > TOTAL - 2) t.set(0);
    playingRef.current = true;
    setPlaying(true);
    anim.current = animate(t, TOTAL - 0.001, {
      duration: (TOTAL - t.get()) * (reduce ? 0.12 : 0.3),
      ease: "linear",
      onComplete: () => {
        playingRef.current = false;
        setPlaying(false);
      },
    });
  };

  const jump = (it: Item) => {
    stop();
    const { s, e } = span(it);
    anim.current = animate(t, (s + e) / 2, { duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const k = e.key;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(k)) return;
    e.preventDefault();
    stop();
    const n = k === "Home" ? 0 : k === "End" ? TOTAL - 1 : clamp(m + (k === "ArrowRight" ? 1 : -1), 0, TOTAL - 1);
    t.set(n + 0.5);
  };

  const active = items.filter((it) => {
    const { s, e } = span(it);
    return s <= m && m < e;
  });
  const isOn = (it: Item) => {
    const { s, e } = span(it);
    return s <= m && m < e;
  };
  const lastYear = START_YEAR + TOTAL / 12 - 1;

  return (
    <div>
      {/* readout + controls */}
      <div className="flex select-none flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="button"
          onClick={togglePlay}
          className="sk-link inline-flex h-11 items-center gap-2 rounded-lg border-2 px-4 text-sm font-semibold"
          style={{ borderColor: "var(--fg)", background: playing ? "var(--accent)" : "var(--paper)", color: playing ? "#0B0B0F" : "var(--fg)" }}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? "Pause" : `Play ${START_YEAR} to ${lastYear}`}
        </button>
        <p className="sk-display text-4xl font-bold sm:text-5xl" aria-live="polite">
          {fmt(m)}
        </p>
        <p className="text-sm sk-faint sm:ml-auto">Drag the ruler, press the arrow keys, or tap a bar.</p>
      </div>

      {/* jump chips */}
      <div className="sk-scroll mt-5 flex select-none items-center gap-2 overflow-x-auto pb-2">
        <span className="shrink-0 text-sm sk-faint">Jump to</span>
        {items
          .filter((it) => it.chip)
          .map((it) => {
            const on = isOn(it);
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => jump(it)}
                className="sk-link h-8 shrink-0 rounded-full border-2 px-3 text-xs font-semibold sm:text-sm"
                style={{ borderColor: "var(--fg)", background: on ? trackFill[it.track] : "var(--paper)", color: on ? "#0B0B0F" : "var(--fg)" }}
              >
                {it.chip}
              </button>
            );
          })}
      </div>

      {/* editor */}
      <div className="sk-paper mt-4 flex select-none overflow-hidden rounded-lg border-2" style={{ borderColor: "var(--fg)" }}>
        {/* track names */}
        <div className="w-24 shrink-0 border-r-2 sm:w-32" style={{ borderColor: "var(--fg)" }}>
          <div style={{ height: RULER }} className="border-b-2" />
          {layout.map((row, r) => (
            <div
              key={row.name}
              style={{ height: row.h, borderColor: r === layout.length - 1 ? "transparent" : undefined }}
              className="flex items-center gap-2 border-b px-3 text-xs font-semibold sk-bdr sm:text-sm"
            >
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 border" style={{ background: trackFill[r], borderColor: "var(--fg)" }} />
              {row.name}
            </div>
          ))}
        </div>

        {/* scrolling lanes */}
        <div ref={scroller} className="sk-scroll min-w-0 flex-1 overflow-x-auto">
          <div ref={content} className="relative" style={{ width: TOTAL * MW }}>
            {/* ruler: this is the scrubber */}
            <div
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
              className="relative cursor-ew-resize border-b-2 outline-none focus-visible:outline focus-visible:-outline-offset-4 focus-visible:outline-(--accent)"
              style={{ height: RULER, borderColor: "var(--fg)", touchAction: "none" }}
            >
              {Array.from({ length: TOTAL / 12 }, (_, y) => (
                <span
                  key={y}
                  className="sk-mono absolute top-0 flex items-center pl-2 text-xs font-medium"
                  style={{ left: y * 12 * MW, height: RULER_YEAR }}
                >
                  {START_YEAR + y}
                </span>
              ))}
              {Array.from({ length: TOTAL }, (_, i) => (
                <span
                  key={i}
                  title={fmt(i)}
                  className="sk-mono absolute flex items-center justify-center text-[10px]"
                  style={{
                    left: i * MW,
                    top: RULER_YEAR,
                    width: MW,
                    height: RULER_MONTH,
                    borderTop: "1px solid var(--line)",
                    background: i === m ? "var(--accent)" : "transparent",
                    color: i === m ? "#0B0B0F" : "var(--faint)",
                    fontWeight: i === m ? 600 : 400,
                  }}
                >
                  {MONTHS[i % 12][0]}
                </span>
              ))}
            </div>

            {/* month and year gridlines */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0" style={{ top: RULER }}>
              {Array.from({ length: TOTAL }, (_, i) => (
                <span
                  key={i}
                  className="absolute inset-y-0"
                  style={{
                    left: i * MW,
                    borderLeft: i % 12 === 0 ? "1.5px solid var(--fg)" : "1px solid var(--line)",
                    opacity: i % 12 === 0 ? 1 : 0.5,
                  }}
                />
              ))}
            </div>

            {/* tracks */}
            {layout.map((row, r) => (
              <div
                key={row.name}
                className="relative border-b sk-bdr"
                style={{ height: row.h, borderColor: r === layout.length - 1 ? "transparent" : undefined }}
              >
                {row.placed.map((p) => {
                  const on = isOn(p.it);
                  const bar = (
                    <span
                      className="flex shrink-0 items-center overflow-hidden border-2"
                      style={{
                        width: p.bw,
                        height: LANE,
                        borderColor: "var(--fg)",
                        background: on ? trackFill[r] : `color-mix(in srgb, ${trackFill[r]} 20%, var(--paper))`,
                        color: on ? "#0B0B0F" : "var(--fg)",
                      }}
                    >
                      <span aria-hidden className="h-full shrink-0 border-r-2" style={{ width: MARK, background: trackFill[r], borderColor: "var(--fg)" }} />
                      {p.side === "in" && <span className="truncate px-2 text-xs font-semibold">{p.label}</span>}
                    </span>
                  );
                  const outside = p.side !== "in" && (
                    <span className="whitespace-nowrap text-xs font-semibold" style={{ color: on ? "var(--accent-text)" : "var(--fg)" }}>
                      {p.label}
                    </span>
                  );
                  return (
                    <button
                      key={p.it.id}
                      type="button"
                      onClick={() => jump(p.it)}
                      aria-label={`${p.it.title}, ${p.it.when}. Jump to it`}
                      className="sk-link absolute z-10 flex items-center text-left"
                      style={{
                        left: p.lo,
                        top: PAD + p.lane * (LANE + GAP),
                        width: p.hi - p.lo,
                        height: LANE,
                        gap: LABEL_GAP,
                        flexDirection: p.side === "left" ? "row-reverse" : "row",
                      }}
                    >
                      {bar}
                      {outside}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* playhead */}
            <motion.div
              aria-hidden
              style={{ left, top: 0, bottom: 0, background: "var(--fg)" }}
              className="pointer-events-none absolute z-20 w-0.5 -translate-x-1/2"
            >
              <span
                className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 border-2"
                style={{ top: RULER - 18, background: "var(--accent)", borderColor: "var(--fg)" }}
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* what was happening */}
      <div className="mt-10">
        <p className="text-sm sk-faint">What I was doing in {fmt(m)}</p>
        {active.length === 0 ? (
          <p className="mt-4 max-w-md text-base leading-7 sk-muted">Nothing logged for this month. Move the playhead, or pick a name under Jump to.</p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {active.map((it) => (
              <motion.li
                key={it.id}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
                className="sk-paper flex flex-col rounded-lg border-2 p-5"
                style={{ borderColor: "var(--fg)" }}
              >
                <div className="flex items-center gap-2 text-xs sk-faint">
                  <span aria-hidden className="h-2.5 w-2.5 border" style={{ background: trackFill[it.track], borderColor: "var(--fg)" }} />
                  {tracks[it.track]}, {it.when}
                </div>
                <h3 className="sk-display mt-3 text-2xl font-semibold">{it.title}</h3>
                <p className="mt-1 text-sm sk-muted">{it.org}</p>
                <ul className="mt-4 space-y-2 text-sm leading-6 sk-muted">
                  {it.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 sk-accent-bg" />
                      {p}
                    </li>
                  ))}
                </ul>
                {it.tags.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-2 pt-5">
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
        )}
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
/*  SCREEN SIZES: the same screen reflowing                            */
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
            className="sk-link h-10 rounded-lg border-2 px-4 text-sm font-semibold"
            style={{ borderColor: "var(--fg)", background: k === i ? "var(--accent)" : "var(--paper)", color: k === i ? "#0B0B0F" : "var(--fg)" }}
          >
            {z.label}
          </button>
        ))}
        <span className="sk-mono ml-auto text-xs sk-faint">{s.w}px wide</span>
      </div>

      <div className="mt-6 rounded-lg border-2 p-4 sm:p-6" style={{ borderColor: "var(--line)" }}>
        <div className="mx-auto transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: s.w, maxWidth: "100%" }}>
          <div className="sk-paper rounded-lg border-2 p-4 sm:p-5" style={{ borderColor: "var(--fg)" }}>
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
              {soilStats.map(([k, v]) => (
                <div key={k} className="rounded-md border p-3 sk-bdr">
                  <p className="text-xs sk-faint">{k}</p>
                  <p className="sk-display mt-1 text-2xl font-semibold">{k === "pH" ? (v / 10).toFixed(1) : `${v}%`}</p>
                  <span className="mt-2 block h-1.5 sk-line-bg">
                    <span className="block h-1.5" style={{ width: `${v}%`, background: "var(--ring)" }} />
                  </span>
                </div>
              ))}
              <div className={`sk-accent-bg rounded-md p-3 ${i >= 2 ? "col-span-2" : ""}`} style={{ color: "#0B0B0F" }}>
                <p className="text-xs">Best crop</p>
                <p className="sk-display mt-1 text-3xl font-bold">Maize</p>
              </div>
              <div className="flex items-center justify-center rounded-md border-2 p-3 text-sm font-semibold" style={{ borderColor: "var(--fg)" }}>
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
/*  PROJECTS: accordion, newest first                                  */
/* ================================================================== */

const led = items.filter((i) => i.track === TRACK.projects).sort((a, b) => b.start - a.start);

function LedProjects() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<string | null>(led[0]?.id ?? null);

  return (
    <div className="border-t-2" style={{ borderColor: "var(--fg)" }}>
      {led.map((p) => {
        const isOpen = open === p.id;
        const year = START_YEAR + Math.floor(p.start / 12);
        return (
          <div key={p.id} className="border-b sk-bdr">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : p.id)}
              className="sk-link grid w-full grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-x-6 py-6 text-left"
            >
              <span className="sk-mono self-start pt-2 text-sm sk-faint">{year}</span>
              <span className="min-w-0">
                <span className="sk-display block text-2xl font-semibold sm:text-4xl">{p.title}</span>
                <span className="mt-2 block text-sm sk-muted">
                  {p.when}, {p.org}
                </span>
              </span>
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2"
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
                  transition={{ duration: reduce ? 0 : 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-6 pb-8">
                    <span aria-hidden />
                    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
                      <ul className="space-y-3 text-base leading-7 sk-muted">
                        {p.points.map((pt) => (
                          <li key={pt} className="flex gap-3">
                            <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 sk-accent-bg" />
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

function ThesisChart() {
  const reduce = useReducedMotion();
  const { results, scaleMax } = thesis;
  const [sel, setSel] = useState(thesis.initial);
  const r = results[sel];

  return (
    <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-start">
      <div role="radiogroup" aria-label="Thesis results, mAP@0.5:0.95" className="space-y-5">
        {results.map((x, k) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={k === sel}
            onClick={() => setSel(k)}
            className="sk-link block w-full text-left"
          >
            <span className="flex items-baseline justify-between gap-4 text-sm">
              <span className={k === sel ? "font-semibold" : "sk-muted"}>{x.label}</span>
              <span className="sk-mono">{x.v.toFixed(4)}</span>
            </span>
            <span className="mt-2 block h-9 border-2" style={{ borderColor: "var(--fg)" }}>
              <motion.span
                initial={reduce ? false : { width: 0 }}
                whileInView={{ width: `${(x.v / scaleMax) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: k * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="block h-full"
                style={{ background: k === sel ? "var(--accent)" : "var(--line)", width: reduce ? `${(x.v / scaleMax) * 100}%` : undefined }}
              />
            </span>
          </button>
        ))}
        <p className="sk-mono pt-1 text-xs sk-faint">mAP@0.5:0.95, scale 0 to {scaleMax}. Higher is better.</p>
      </div>

      <div className="rounded-lg border-2 p-6" style={{ borderColor: "var(--fg)" }} aria-live="polite">
        <p className="text-sm sk-faint">{r.label}</p>
        <p className="sk-display sk-accent mt-2 text-6xl font-bold">{r.v.toFixed(4)}</p>
        <p className="mt-4 text-base leading-7 sk-muted">{r.note}</p>
      </div>
    </div>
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
/*  FIND ME: copy the email with one click                             */
/* ================================================================== */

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

  return (
    <ul className="border-t-2" style={{ borderColor: "var(--fg)" }}>
      <li className="border-b sk-bdr">
        <button type="button" onClick={copy} className="sk-link flex w-full items-center justify-between gap-4 py-6 text-left">
          <span className="min-w-0">
            <span className="block text-sm sk-faint">Email</span>
            <span className="sk-display mt-1 block break-all text-2xl font-semibold sm:text-4xl">{EMAIL}</span>
          </span>
          <span
            className="flex h-10 shrink-0 items-center gap-2 rounded-lg border-2 px-3 text-sm font-semibold"
            style={{ borderColor: "var(--fg)", background: copied ? "var(--accent)" : "transparent", color: copied ? "#0B0B0F" : "var(--fg)" }}
            aria-live="polite"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy"}
          </span>
        </button>
      </li>
      {links.map((r) => (
        <li key={r.k} className="border-b sk-bdr">
          <a href={r.href} target="_blank" rel="noopener noreferrer" className="sk-link group flex items-center justify-between gap-4 py-6">
            <span className="min-w-0">
              <span className="block text-sm sk-faint">{r.k}</span>
              <span className="sk-display mt-1 block break-all text-2xl font-semibold sm:text-4xl">{r.v}</span>
            </span>
            <ArrowUpRight size={26} className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </a>
        </li>
      ))}
      <li className="py-6 text-sm sk-muted">{LOCATION}</li>
    </ul>
  );
}

/* ================================================================== */
/*  PAGE                                                               */
/* ================================================================== */

export default function ExperiencePage() {
  const reduce = useReducedMotion();
  const cgpa = (education.cgpa / education.cgpaMax) * 100;
  const cgpaText = `${education.cgpa.toFixed(2)} out of ${education.cgpaMax.toFixed(2)}`;
  const nexItem = items.find((i) => i.id === "nexgenix");

  return (
    <main className="sk min-h-screen overflow-x-clip">
      <style>{THEME_CSS}</style>
      <Navbar />

      {/* HERO: timeline */}
      <section>
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:pb-28 lg:pt-36">
          <h1 className="sk-display max-w-3xl text-5xl font-bold sm:text-7xl">{HERO.title}</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 sk-muted">{HERO.text}</p>
          <div className="mt-12">
            <Timeline />
          </div>
        </div>
      </section>

      {/* NEXGENIX */}
      <Section title={nexgenix.heading} intro={nexgenix.text} tone="night">
        <dl className="border-t-2" style={{ borderColor: "var(--fg)" }}>
          {nexgenix.stats.map((s) => (
            <div key={s.label} className="grid grid-cols-[minmax(0,9rem)_1fr] items-baseline gap-6 border-b py-6 sk-bdr sm:grid-cols-[13rem_1fr]">
              <dt className="sk-display sk-accent text-6xl font-bold sm:text-7xl">
                <CountUp to={s.to} suffix={s.suffix} />
              </dt>
              <dd className="max-w-xs text-base leading-7 sk-muted">{s.label}</dd>
            </div>
          ))}
        </dl>

        {nexItem && (
          <ul className="mt-10 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {nexItem.points.map((p) => (
              <li key={p} className="flex gap-3 text-base leading-7 sk-muted">
                <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 sk-accent-bg" />
                {p}
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* SCREEN SIZES */}
      <Section title="One design, four screen sizes." intro="Pick a size to see the same soil report reflow.">
        <ScreenSizes />
      </Section>

      {/* PROJECTS */}
      <Section title="Projects I built." intro={`${led.length} projects, newest first. Open one to see what I did in it.`}>
        <LedProjects />
      </Section>

      {/* THESIS */}
      <Section title="What the thesis results show." intro={`${thesis.title}. Tap a bar to read what it means.`} tone="night">
        <ThesisChart />
      </Section>

      {/* EDUCATION */}
      <Section title="Degree, thesis and certificates.">
        <div className="space-y-6">
          <div className="sk-paper rounded-lg border-2 p-6 sm:p-8" style={{ borderColor: "var(--fg)" }}>
            <p className="text-sm sk-faint">
              {education.years}, {education.school}
            </p>
            <h3 className="sk-display mt-3 text-3xl font-semibold">{education.degree}</h3>

            <div className="mt-8">
              <div className="flex items-baseline justify-between">
                <p className="text-sm sk-muted">CGPA</p>
                <p className="sk-display text-4xl font-bold">
                  {education.cgpa.toFixed(2)} <span className="text-lg font-medium sk-faint">/ {education.cgpaMax.toFixed(2)}</span>
                </p>
              </div>
              <div className="mt-3 h-3 sk-line-bg" role="img" aria-label={`CGPA ${cgpaText}`}>
                <motion.span
                  initial={reduce ? false : { width: 0 }}
                  whileInView={{ width: `${cgpa}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  className="sk-accent-bg block h-3"
                  style={reduce ? { width: `${cgpa}%` } : undefined}
                />
              </div>
            </div>

            <div className="mt-8 border-t pt-6 sk-bdr">
              <p className="text-sm sk-faint">Thesis</p>
              <p className="mt-2 text-lg leading-7">{thesis.title}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-6">
              {items
                .filter((i) => i.track === TRACK.certificates)
                .map((c) => (
                  <div key={c.id} className="rounded-lg border-2 border-dashed p-6" style={{ borderColor: "var(--fg)" }}>
                    <p className="text-sm sk-accent">Certificate, {c.when}</p>
                    <h3 className="sk-display mt-2 text-2xl font-semibold">{c.title}</h3>
                    <p className="mt-2 text-sm leading-6 sk-muted">{c.org}</p>
                  </div>
                ))}
            </div>

            <div className="rounded-lg border-2 p-6" style={{ borderColor: "var(--fg)" }}>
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
      </Section>

      {/* FIND ME */}
      <Section title="Where to find me.">
        <FindMe />
      </Section>

      {/* CTA */}
      <section className="sk-hot">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-3xl text-5xl font-bold sm:text-7xl">Let&apos;s talk about your project.</h2>
          <p className="mt-6 max-w-md text-lg leading-8">See the work first, or write to me directly.</p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className="sk-link group inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: "#0B0B0F", color: "#F0F7FF" }}
            >
              Get in touch
              <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/projects"
              className="sk-link inline-flex h-12 items-center justify-center rounded-lg border-2 px-6 text-sm font-semibold"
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