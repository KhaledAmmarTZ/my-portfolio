"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType, KeyboardEvent, PointerEvent, ReactNode } from "react";

const TITLE = "DriveFusion — UI/UX Case Study | Khaled Ammar";
const DESCRIPTION =
  "DriveFusion brings several Google Drive accounts into one mobile interface without moving files or merging storage. A UI/UX case study by Khaled Ammar.";

const ASSETS = "/images/drivefusion";
const png = (name: string) => `${ASSETS}/${name}.png`;
const q = (n: number) => `${(n / 14.4).toFixed(4)}cqw`;

const INK = "#101112";
const GRAPHITE = "#16181b";
const CREAM = "#f1f2eb";
const LIME = "#c8f560";
const FG = "#f4f4f5";
const FG2 = "#b4b4bd";
const FG3 = "#9a9aa6";

type StageProps = { id: string; label: string; h: number; bg: string; className?: string; children: ReactNode };
function Stage({ id, label, h, bg, className = "", children }: StageProps) {
  return (
    <section id={id} aria-label={label} className={`df-section ${className}`.trim()} style={{ background: bg }}>
      <div className="df-stage" style={{ aspectRatio: `1440 / ${h}` }}>
        {children}
      </div>
    </section>
  );
}

function Art({ src, y = 0, alt = "" }: { src: string; y?: number; alt?: string }) {
  return (
    <img
      className="df-art"
      src={png(src)}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading="lazy"
      decoding="async"
      style={{ top: q(y) }}
    />
  );
}

type TProps = {
  x: number;
  y: number;
  w?: number;
  s: number;
  c?: string;
  font?: "sans" | "mono" | "inter";
  wt?: number;
  ls?: number; // letter-spacing in %
  lh?: number; // line-height in design px
  al?: "left" | "right" | "center";
  o?: number;
  nowrap?: boolean;
  as?: ElementType;
  href?: string;
  deco?: boolean;
  children: ReactNode;
};
function T({ x, y, w, s, c = FG, font = "sans", wt = 400, ls, lh, al = "left", o, nowrap, as = "p", href, deco, children }: TProps) {
  const style: CSSProperties = {
    left: q(x),
    top: q(y),
    width: w !== undefined ? q(w) : undefined,
    fontSize: q(s),
    color: c,
    fontWeight: wt,
    textAlign: al,
    opacity: o,
    lineHeight: lh !== undefined ? q(lh) : 1.25,
    letterSpacing: ls !== undefined ? `${ls / 100}em` : undefined,
    whiteSpace: nowrap ? "nowrap" : undefined,
  };
  const className = `df-abs df-${font}`;
  if (href) {
    return (
      <a className={className} style={style} href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  const Tag = as;
  return (
    <Tag className={className} style={style} aria-hidden={deco ? true : undefined}>
      {children}
    </Tag>
  );
}

type BProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  bg?: string;
  r?: number;
  border?: string;
  shadow?: string;
  center?: boolean;
  children?: ReactNode;
};
function B({ x, y, w, h, bg, r = 0, border, shadow, center, children }: BProps) {
  return (
    <div
      className="df-abs"
      style={{
        left: q(x),
        top: q(y),
        width: q(w),
        height: q(h),
        background: bg,
        borderRadius: q(r),
        border,
        boxShadow: shadow,
        display: center ? "grid" : undefined,
        placeItems: center ? "center" : undefined,
      }}
    >
      {children}
    </div>
  );
}

const Watermark = ({ x, y, w, s, c = "#ffffff", o = 0.2, children }: { x: number; y: number; w: number; s: number; c?: string; o?: number; children: ReactNode }) => (
  <T x={x} y={y} w={w} s={s} font="mono" wt={700} ls={4} c={c} o={o} nowrap deco as="div">
    {children}
  </T>
);

function FileGlyph({ c }: { c: string }) {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
    </svg>
  );
}

/* ------------------------------------------------- draggable upload priority */

const CARD_W = 604;
const CARD_H = 105;
const PITCH = 121.5; // row top to row top (2381 -> 2503 -> 2624)

type PriorityItem = { id: string; name: string; free: string; color: string; tint: string };

const rowText: CSSProperties = { position: "absolute", margin: 0, whiteSpace: "nowrap", lineHeight: 1.25 };

function PriorityList({ items, x, y }: { items: ReadonlyArray<PriorityItem>; x: number; y: number }) {
  const [order, setOrder] = useState<string[]>(() => items.map((i) => i.id));
  const [drag, setDrag] = useState<{ id: string; y: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const start = useRef({ py: 0, y0: 0, scale: 1 });

  const maxY = (items.length - 1) * PITCH;
  const move = (id: string, to: number) =>
    setOrder((o) => {
      const next = o.filter((v) => v !== id);
      next.splice(Math.max(0, Math.min(items.length - 1, to)), 0, id);
      return next;
    });

  const onDown = (e: PointerEvent<HTMLDivElement>, id: string) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const rect = wrap.current?.getBoundingClientRect();
    if (!rect) return;
    const y0 = order.indexOf(id) * PITCH;
    start.current = { py: e.clientY, y0, scale: rect.width / CARD_W };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, y: y0 });
  };

  const onMove = (e: PointerEvent<HTMLDivElement>, id: string) => {
    if (!drag || drag.id !== id) return;
    const { py, y0, scale } = start.current;
    const ny = Math.max(0, Math.min(maxY, y0 + (e.clientY - py) / scale));
    setDrag({ id, y: ny });
    const target = Math.round(ny / PITCH);
    if (order.indexOf(id) !== target) move(id, target);
  };

  const onUp = () => setDrag(null);

  const onKey = (e: KeyboardEvent<HTMLDivElement>, id: string) => {
    const i = order.indexOf(id);
    if (e.key === "ArrowUp" && i > 0) {
      e.preventDefault();
      move(id, i - 1);
    } else if (e.key === "ArrowDown" && i < items.length - 1) {
      e.preventDefault();
      move(id, i + 1);
    }
  };

  return (
    <div
      ref={wrap}
      role="list"
      aria-label="Upload priority. Drag, or focus a row and use the arrow keys, to reorder."
      style={{
        position: "absolute",
        left: q(x),
        top: q(y),
        width: q(CARD_W),
        height: q(maxY + CARD_H),
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
    >
      {items.map((p) => {
        const rank = order.indexOf(p.id);
        const dragging = drag?.id === p.id;
        const ty = dragging ? drag.y : rank * PITCH;
        return (
          <div
            key={p.id}
            role="listitem"
            tabIndex={0}
            aria-label={`${p.name}, priority ${rank + 1} of ${items.length}`}
            onPointerDown={(e) => onDown(e, p.id)}
            onPointerMove={(e) => onMove(e, p.id)}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={(e) => onKey(e, p.id)}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: q(CARD_W),
              height: q(CARD_H),
              borderRadius: q(35),
              background: "#131316",
              transform: `translateY(${q(ty)}) scale(${dragging ? 1.025 : 1})`,
              transition: dragging ? "box-shadow .2s ease" : "transform .32s cubic-bezier(.2,.8,.2,1), box-shadow .2s ease",
              boxShadow: dragging ? "0 28px 56px rgba(0,0,0,.45)" : "none",
              zIndex: dragging ? 2 : 1,
              cursor: dragging ? "grabbing" : "grab",
              touchAction: "pan-y", // touch users drag from the number badge
            }}
          >
            {/* the rank changes, the account color never does */}
            <div
              style={{
                position: "absolute",
                left: q(26),
                top: q(26),
                width: q(53),
                height: q(53),
                borderRadius: "50%",
                background: p.tint,
                border: `2px solid ${p.color}88`,
                display: "grid",
                placeItems: "center",
                touchAction: "none",
              }}
            >
              <span className="df-mono" style={{ fontSize: q(24.7), fontWeight: 600, color: p.color, lineHeight: 1 }}>
                {rank + 1}
              </span>
            </div>
            <p className="df-sans" style={{ ...rowText, left: q(88), top: q(22), fontSize: q(22.4), fontWeight: 500, color: FG }}>
              {p.name}
            </p>
            <p className="df-sans" style={{ ...rowText, left: q(88), top: q(54), fontSize: q(20.7), color: FG3 }}>
              {p.free}
            </p>
            {rank === 0 ? (
              <>
                <div style={{ position: "absolute", left: q(379), top: q(31), width: q(215), height: q(42), borderRadius: q(100), background: LIME }} />
                <p className="df-sans" style={{ ...rowText, left: q(379), top: q(40), width: q(215), textAlign: "center", fontSize: q(19), fontWeight: 600, color: "#0b0b0d" }}>
                  Uploads here first
                </p>
              </>
            ) : (
              <p className="df-sans" style={{ ...rowText, left: q(508), top: q(40), width: q(74), textAlign: "right", fontSize: q(19), color: FG3 }}>
                Fallback
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------- user flow */

// [label, x, y, width] — pill height is 48
const FLOW_PILLS: ReadonlyArray<readonly [string, number, number, number]> = [
  ["Open app", 175, 886, 143],
  ["First launch", 414, 479, 161],
  ["Intro", 671, 358, 94],
  ["Connect Google", 671, 479, 201],
  ["Choose account", 1020, 448, 202],
  ["Consent", 1020, 510, 129],
  ["Set priority", 671, 600, 154],
  ["Home", 414, 1293, 105],
  ["Search", 671, 789, 117],
  ["Recent searches", 1020, 727, 207],
  ["Results by Drive", 1020, 789, 202],
  ["No matches", 1020, 851, 163],
  ["Files", 671, 1003, 95],
  ["Browse a Drive", 1020, 941, 190],
  ["Preview", 1020, 1003, 125],
  ["File details", 1020, 1065, 152],
  ["Upload", 671, 1248, 120],
  ["Choose files", 1020, 1155, 167],
  ["In progress", 1020, 1217, 156],
  ["Complete", 1020, 1279, 141],
  ["Interrupted", 1020, 1341, 156],
  ["Storage", 671, 1431, 124],
  ["Usage by Drive", 1020, 1431, 191],
  ["Settings", 671, 1582, 129],
  ["Connected accounts", 1020, 1520, 244],
  ["Upload priority", 1020, 1582, 188],
  ["Remove account", 1020, 1644, 207],
  ["When something fails", 671, 1796, 253],
  ["Sign-in expired", 1020, 1734, 192],
  ["Offline", 1020, 1796, 113],
  ["Not enough space", 1020, 1858, 221],
];

const FLOW_CHILDREN: Record<string, string[]> = {
  "Open app": ["First launch", "Home"],
  "First launch": ["Intro", "Connect Google", "Set priority"],
  "Connect Google": ["Choose account", "Consent"],
  Home: ["Search", "Files", "Upload", "Storage", "Settings", "When something fails"],
  Search: ["Recent searches", "Results by Drive", "No matches"],
  Files: ["Browse a Drive", "Preview", "File details"],
  Upload: ["Choose files", "In progress", "Complete", "Interrupted"],
  Storage: ["Usage by Drive"],
  Settings: ["Connected accounts", "Upload priority", "Remove account"],
  "When something fails": ["Sign-in expired", "Offline", "Not enough space"],
};

function buildFlow() {
  const byLabel = new Map(FLOW_PILLS.map((p) => [p[0], p] as const));
  const paths: string[] = [];
  const dots: Array<{ x: number; y: number; hi: boolean }> = [];
  for (const [parent, kids] of Object.entries(FLOW_CHILDREN)) {
    const p = byLabel.get(parent);
    if (!p) continue;
    const x1 = p[1] + p[3];
    const y1 = p[2] + 24;
    dots.push({ x: x1, y: y1, hi: parent === "Upload" });
    for (const kid of kids) {
      const k = byLabel.get(kid);
      if (!k) continue;
      const x2 = k[1];
      const y2 = k[2] + 24;
      const xm = Math.round(x1 + (x2 - x1) / 2);
      const dy = y2 - y1;
      if (Math.abs(dy) < 1) {
        paths.push(`M${x1} ${y1}L${x2} ${y2}`);
      } else {
        const s = dy > 0 ? 1 : -1;
        const r = Math.min(16, Math.abs(dy) / 2);
        paths.push(`M${x1} ${y1}L${xm - r} ${y1}Q${xm} ${y1} ${xm} ${y1 + s * r}L${xm} ${y2 - s * r}Q${xm} ${y2} ${xm + r} ${y2}L${x2} ${y2}`);
      }
    }
  }
  return { paths, dots };
}
const FLOW = buildFlow();

/* ------------------------------------------------------------------ data */

const INSIGHTS = [
  { n: "01", t: "People look for the file first.", d: "Search starts across every connected Drive and only narrows when someone asks it to.", x: 96, y: 307 },
  { n: "02", t: "Ownership is never optional.", d: "Every file shows which Google account holds it, so a result is never ambiguous.", x: 730, y: 307 },
  { n: "03", t: "Storage is not one number.", d: "Each account keeps its own quota. Totals help, but a file still lands in a single Drive.", x: 96, y: 562 },
  { n: "04", t: "Trust comes before permissions.", d: "Say what Google will ask and what stays on the device before the sign-in page appears.", x: 730, y: 562 },
];

const PHASES = [
  { n: "PHASE 01", t: "Discover", x: 97, y: 375, hi: false, items: [["Map accounts, quotas and permissions", 519], ["List what can go wrong", 584], ["Decide what stays on the device", 623]] },
  { n: "PHASE 02", t: "Define", x: 413, y: 410, hi: false, items: [["Write the how-might-we question", 555], ["Set the upload priority rule", 619], ["Pick one action color and clear signals", 658]] },
  { n: "PHASE 03", t: "Design", x: 729, y: 444, hi: true, items: [["Onboarding and sign-in flow", 589], ["Browse, search and upload screens", 653], ["Tokens and components", 718]] },
  { n: "PHASE 04", t: "Refine", x: 1047, y: 480, hi: false, items: [["Loading, empty and error states", 625], ["Offline and recovery paths", 689], ["Contrast and frame-size checks", 728]] },
] as const;

const GANTT = [
  { name: "Discover", sub: "Accounts, quotas, permissions", s: 1, e: 3, hi: false },
  { name: "Define", sub: "Question, rules, constraints", s: 3, e: 5, hi: false },
  { name: "Design", sub: "Flows, screens, components", s: 5, e: 11, hi: true },
  { name: "Refine", sub: "States, contrast, frame sizes", s: 10, e: 14, hi: false },
] as const;
const COL = 73.1;
const GRID_X = 320;
const GRID_Y = 540;
const ROW_H = 74;

const SWATCHES = [
  { name: "Fusion Lime", role: "Primary and active", hex: "#C8F560", why: "Easy to spot on graphite. Use for the next action or active progress, not success.", x: 1004, y: 1125, ink: INK },
  { name: "Off-white", role: "Primary text", hex: "#F4F4F5", why: "Keeps titles, filenames and actions crisp on dark surfaces.", x: 614, y: 1407, ink: INK },
  { name: "Cool Gray", role: "Secondary text", hex: "#B4B4BD", why: "Distinguishes descriptions and values from primary labels.", x: 976, y: 806, ink: INK },
  { name: "Graphite", role: "Background", hex: "#0B0B0D", why: "A quiet canvas keeps files, controls and previews in focus.", x: 494, y: 932, ink: "#ffffff" },
  { name: "Surface", role: "Cards and sheets", hex: "#131316", why: "Groups related content without using heavy outlines.", x: 109, y: 1316, ink: "#ffffff" },
] as const;

const SEARCH_ROWS = [
  { name: "Q3 Launch Deck.pptx", owner: "Work", y: 1666, tint: "#2f2318", glyph: "#ff8a5b", dot: "#ff8a5b" },
  { name: "Budget 2025.xlsx", owner: "Personal", y: 1746, tint: "#142b22", glyph: "#4ade80", dot: "#6aa8ff" },
  { name: "Lit-review-draft.pdf", owner: "Research", y: 1826, tint: "#33201f", glyph: "#ff6b6b", dot: "#b69cff" },
  { name: "Kyoto-sunset.heic", owner: "Personal", y: 1907, tint: "#25203a", glyph: "#b69cff", dot: "#6aa8ff" },
] as const;

const PRIORITY: ReadonlyArray<PriorityItem> = [
  { id: "personal", name: "Personal", free: "3.6 GB free", color: "#6aa8ff", tint: "#1d2740" },
  { id: "research", name: "Research Lab", free: "61.8 GB free", color: "#ff7eb3", tint: "#3a1f33" },
  { id: "archive", name: "Archive", free: "10.9 GB free", color: "#b69cff", tint: "#2c2547" },
];

const ROUTES = [
  { x: 827, y: 546, n: "ROUTE 01", color: "#ff7eb3" },
  { x: 585, y: 982, n: "ROUTE 02", color: "#6aa8ff" },
  { x: 1069, y: 982, n: "ROUTE 03", color: "#b69cff" },
] as const;

// packets travel from each Drive into the center product
const PACKETS = [
  { id: "dfP1", color: "#ff7eb3", delay: 0, dur: 1.4 },
  { id: "dfP2", color: "#6aa8ff", delay: 0.8, dur: 2.2 },
  { id: "dfP3", color: "#b69cff", delay: 1.6, dur: 2.2 },
] as const;

const SCREEN_CAPTIONS = [
  { t: "One interface", d: "Introduce the unified view without suggesting a merge.", tx: 762, ty: 1028, tw: 355, dx: 740, dy: 1075, dw: 397, dc: "#37373c" },
  { t: "Multiple sign-ins", d: "Show How Personal and other Google account", tx: 265, ty: 1725, tw: 475, dx: 262, dy: 1783, dw: 397, dc: "#37373c" },
  { t: "Set a priority", d: "Drag accounts into your preferred order", tx: 780, ty: 2888, tw: 350, dx: 760, dy: 2945, dw: 370, dc: "#37373c" },
  { t: "Home of all", d: "A modern ui containing all drive by differentiate with each drive has its own color", tx: 399, ty: 3668, tw: 292, dx: 391, dy: 3718, dw: 321, dc: "#000000" },
] as const;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600;700&family=Inter:wght@400;500&display=swap');
.df{background:${GRAPHITE};color:${FG};font-family:'Geist',Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
.df *{box-sizing:border-box}
.df-section{position:relative;width:100%;overflow:hidden}
.df-stage{position:relative;width:100%;max-width:2160px;margin:0 auto;container-type:inline-size}
.df-abs{position:absolute;margin:0;font-style:normal}
.df-art{position:absolute;left:0;width:100%;height:auto;display:block;pointer-events:none;user-select:none}
.df-sans{font-family:'Geist',Inter,system-ui,sans-serif}
.df-mono{font-family:'Geist Mono',ui-monospace,SFMono-Regular,Menlo,monospace}
.df-inter{font-family:Inter,system-ui,sans-serif}
a.df-abs{text-decoration:none}
a.df-abs:hover{text-decoration:underline;text-underline-offset:.2em}
.df-pill{display:flex;align-items:center;justify-content:center;white-space:nowrap}

/* mobile: keep the hero clear of the fixed navbar */
@media (max-width:768px){.df-cover{padding-top:clamp(88px,22vw,120px)}}

/* drives connecting to the product */
@keyframes dfDash{to{stroke-dashoffset:-28}}
@keyframes dfPulse{0%{transform:scale(.92);opacity:.6}100%{transform:scale(1.7);opacity:0}}
@keyframes dfDrive{0%,100%{opacity:0}12%{opacity:.9}45%{opacity:0}}
.df-flow{stroke-dasharray:6 8;animation:dfDash 1.1s linear infinite}
.df-pulse{animation:dfPulse 2.4s ease-out infinite;pointer-events:none}
.df-drive{animation:dfDrive 2.4s ease-in-out infinite;pointer-events:none}
@media (prefers-reduced-motion:reduce){
  .df-flow,.df-pulse,.df-drive{animation:none}
  .df-packet{display:none}
}
`;

/* ------------------------------------------------------------------ page */

export default function DriveFusionCaseStudy() {
  // this file is a client component (needed for drag), so metadata is set here
  useEffect(() => {
    document.title = TITLE;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = DESCRIPTION;
  }, []);

  return (
    <main className="df">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      {/* 01 — Cover */}
      <Stage id="cover" label="DriveFusion case study cover" h={1150} bg={GRAPHITE} className="df-cover">
        <Art src="cover-art" alt="DriveFusion home screen on a tilted phone with a lime glow" />
        <T x={96} y={96} s={24} font="inter" c="#ffffff" nowrap>UI/UX Case Study</T>
        <T x={1234} y={96} w={111} s={24} font="inter" c="#ffffff" al="right" nowrap>Dec 2026</T>
        <T as="h1" x={96} y={218} w={640} s={106} wt={600} ls={-3} lh={100}>
          Every Drive.<br />One place.
        </T>
        <T x={96} y={454} w={496} s={25} c={FG2} lh={37}>
          Browse, search, and upload across your Google Drive accounts without moving files or merging storage.
        </T>
      </Stage>

      {/* 02 — Overview */}
      <Stage id="overview" label="Overview" h={2896} bg={CREAM}>
        <T as="h2" x={96} y={123} w={640} s={62} wt={600} ls={-3} lh={64} c={INK}>
          Unify the view.<br />Keep ownership clear.
        </T>
        <T x={1127} y={123} w={217} s={16} font="mono" ls={4} c="#42483e" al="right" nowrap>THE DESIGN CHALLENGE</T>
        <T x={95} y={295} w={1249} s={25} lh={37} c="#343b32">
          When files span personal, research, and archive accounts, switching between Drives can make it harder to find a file or tell where an upload will land. DriveFusion brings those accounts into one mobile interface while preserving each account’s files and storage quota.
        </T>

        {/* challenge cards */}
        {[
          { x: 167, y: 739, n: "01", t: "Find across accounts", d: "Search connected Drives together or narrow the results to a single account." },
          { x: 857, y: 1603, n: "02", t: "See who owns what", d: "Account labels and colors keep ownership visible as you browse." },
          { x: 165, y: 2454, n: "03", t: "Decide where uploads go", d: "Set an upload order without combining available space across accounts." },
        ].map((c) => (
          <div key={c.n}>
            <B x={c.x} y={c.y} w={416} h={185} r={18} bg="rgba(200,245,96,0.21)" border="1px solid rgba(255,255,255,0.55)" shadow="0 24px 48px rgba(61,81,48,0.08)" />
            <T x={c.x + 24} y={c.y + 22} s={16} font="mono" c="#3d5130" nowrap>{c.n}</T>
            <T as="h3" x={c.x + 24} y={c.y + 57} w={368} s={25} wt={600} c={INK}>{c.t}</T>
            <T x={c.x + 24} y={c.y + 100} w={368} s={20} lh={28} c="#41493c">{c.d}</T>
          </div>
        ))}

        {/* routing diagram: Drives connect to the center product */}
        <svg className="df-abs" viewBox="0 0 1440 2896" preserveAspectRatio="none" style={{ left: 0, top: 0, width: "100%", height: "100%" }} aria-hidden="true">
          <defs>
            <linearGradient id="dfLineBlue" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6aa8ff" /><stop offset="1" stopColor="#b69cff" /></linearGradient>
            <linearGradient id="dfLineLav" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ff9ec8" /><stop offset="1" stopColor="#b69cff" /></linearGradient>
          </defs>
          <path id="dfP1" className="df-flow" d="M946 622 L946 720" stroke="#ff7eb3" strokeWidth="2" fill="none" />
          <path id="dfP2" className="df-flow" d="M704 982 C704 850 760 798 870 798" stroke="url(#dfLineBlue)" strokeWidth="2" fill="none" />
          <path id="dfP3" className="df-flow" d="M1188 982 C1188 850 1133 798 1023 798" stroke="url(#dfLineLav)" strokeWidth="2" fill="none" />
          {[
            [946, 622, "#ff7eb3"],
            [946, 720, "#ff7eb3"],
            [870, 798, "#6aa8ff"],
            [1023, 798, "#b69cff"],
            [704, 982, "#6aa8ff"],
            [1188, 982, "#b69cff"],
          ].map(([cx, cy, col]) => (
            <circle key={`${cx}-${cy}`} cx={cx as number} cy={cy as number} r="6.5" fill="#1a2033" stroke={col as string} strokeWidth="2" />
          ))}
          {PACKETS.map((p) => (
            <g key={p.id} className="df-packet" opacity="0">
              <circle r="9" fill={p.color} opacity=".25" />
              <circle r="4.5" fill={p.color} />
              <animateMotion dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite">
                <mpath href={`#${p.id}`} />
              </animateMotion>
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite" />
            </g>
          ))}
        </svg>
        {ROUTES.map((r, i) => (
          <div key={r.n}>
            <B x={r.x} y={r.y} w={238} h={76} r={16} bg="#1a2033" border="1px solid #2c3552" />
            <div
              className="df-abs df-drive"
              style={{ left: q(r.x), top: q(r.y), width: q(238), height: q(76), borderRadius: q(16), border: `2px solid ${r.color}`, animationDelay: `${i * 0.8}s` }}
            />
            <img className="df-abs" src={png("google-drive")} alt="" style={{ left: q(r.x + 16), top: q(r.y + 17), width: q(42), height: q(42) }} />
            <T x={r.x + 72} y={r.y + 14} s={19.6} wt={500} c="#f0f3ff" nowrap>Google Drive</T>
            <B x={r.x + 72} y={r.y + 49} w={8} h={8} r={100} bg={r.color} />
            <T x={r.x + 88} y={r.y + 46} s={11.5} font="mono" ls={8} c="#9aa3c0" nowrap>{r.n}</T>
          </div>
        ))}
        <div
          className="df-abs df-pulse"
          style={{ left: q(870), top: q(720), width: q(153), height: q(153), borderRadius: q(34), border: "2px solid #b69cff" }}
        />
        <img className="df-abs" src={png("app-icon")} alt="DriveFusion app icon" style={{ left: q(870), top: q(720), width: q(153), height: q(153) }} />

        {/* challenge 02 — search card */}
        <B x={95} y={1489} w={596} h={513} r={37} bg="#131316" />
        <T x={141} y={1530} s={20.4} c={FG3} nowrap>Search all Drives</T>
        <T x={138} y={1603} s={18.7} wt={500} nowrap>All Accounts</T>
        {[
          { x: 270, w: 127, t: "Personal", tx: 295 },
          { x: 395, w: 97, t: "Work", tx: 420 },
          { x: 489, w: 133, t: "Research", tx: 514 },
        ].map((p) => (
          <div key={p.t}>
            <B x={p.x} y={1594} w={p.w} h={42} r={100} border="1px solid #f4f4f5" />
            <T x={p.tx} y={1605} s={18.7} wt={500} nowrap>{p.t}</T>
          </div>
        ))}
        {SEARCH_ROWS.map((r) => (
          <div key={r.name}>
            <B x={127} y={r.y - 3} w={50} h={50} r={15} bg={r.tint} center>
              <div style={{ width: q(24), height: q(24) }}><FileGlyph c={r.glyph} /></div>
            </B>
            <T x={189} y={r.y} s={21.3} wt={500} nowrap>{r.name}</T>
            <B x={189} y={r.y + 38} w={9} h={9} r={100} bg={r.dot} />
            <T x={206} y={r.y + 33} s={17.9} c={FG2} nowrap>{r.owner}</T>
          </div>
        ))}

        {/* challenge 03 — upload priority (drag to reorder) */}
        <PriorityList items={PRIORITY} x={740} y={2381} />
      </Stage>

      {/* 03 — Insights */}
      <Stage id="insights" label="Research and insights" h={867} bg={GRAPHITE}>
        <T x={1119} y={70} w={225} s={16} font="mono" ls={4} c={LIME} al="right" nowrap>WHAT SHAPED THE DESIGN</T>
        <T as="h2" x={96} y={129} w={660} s={62} wt={600} ls={-3} lh={64}>
          Four insights.<br />Every screen.
        </T>
        <T x={776} y={125} w={568} s={23} lh={34} c={FG2}>
          Before drawing screens, the problem was broken down into what people need to know at each moment: which Drive a file is in, how much space is left, and what happens next.
        </T>
        {INSIGHTS.map((c) => (
          <div key={c.n}>
            <B x={c.x} y={c.y} w={614} h={235} r={27} bg="rgba(200,245,96,0.21)" border="1px solid rgba(200,245,96,0.35)" />
            <T x={c.x + 39} y={c.y + 39} s={15.6} font="mono" ls={4} c={LIME} nowrap>{c.n}</T>
            <T as="h3" x={c.x + 39} y={c.y + 79} w={536} s={33.2} wt={600} ls={-2} lh={40}>{c.t}</T>
            <T x={c.x + 39} y={c.y + 137} w={536} s={19.5} lh={29} c={FG2}>{c.d}</T>
          </div>
        ))}
      </Stage>

      {/* 04 — Problem */}
      <Stage id="problem" label="Problem and how might we" h={662} bg={LIME}>
        <Watermark x={490} y={-25} w={950} s={214}>PROBLEM</Watermark>
        <T x={97} y={71} w={380} s={24} lh={34} c="#28351d">
          People keep files across personal, research and archive Google accounts. Switching between them to find a file, or to guess where an upload will land, costs time and trust.
        </T>
        <T as="h2" x={476} y={242} w={868} s={72} wt={600} ls={-3} lh={76} c={INK} al="right">
          Show every Drive in one place without losing track of who owns what?
        </T>
        <T x={104} y={496} s={16} font="mono" ls={4} c={INK} nowrap>DESIGN CONSTRAINTS</T>
        {[
          { x: 104, w: 446, t: "Runs on the device, no DriveFusion server" },
          { x: 562, w: 295, t: "Files never change owner" },
          { x: 869, w: 376, t: "Each account keeps its own quota" },
        ].map((c) => (
          <div key={c.t}>
            <B x={c.x} y={533} w={c.w} h={56} r={100} bg={INK} />
            <T x={c.x} y={549} w={c.w} s={20} wt={500} al="center" nowrap>{c.t}</T>
          </div>
        ))}
      </Stage>

      {/* 05 — Timeline */}
      <Stage id="timeline" label="Timeline" h={918} bg={CREAM}>
        <Watermark x={465} y={-23} w={978} s={191} c="#aaaaaa">TIMELINE</Watermark>
        <T as="h2" x={96} y={124} w={660} s={62} wt={600} ls={-3} lh={64} c={INK}>
          Two weeks.<br />Idea to final pixel.
        </T>
        <T x={731} y={200} w={568} s={23} lh={34} c="#343b32">
          Work overlapped on purpose: the how-might-we shaped the flows while they were still being drawn, and recovery states were added before the screens were final.
        </T>
        <B x={96} y={355} w={1248} h={112} r={28} bg={INK} />
        <T x={128} y={401} s={16} font="mono" ls={6} c={LIME} nowrap>DAY 0</T>
        <T x={204} y={381} w={1000} s={21} lh={30} c={FG}>
          A friend’s problem sparked the idea: files spread across several Google Drives, with no way to see them together.
        </T>

        {/* gantt */}
        <T x={GRID_X + 4} y={490} s={14.6} font="mono" ls={6} c="#42483e" nowrap>WEEK 1</T>
        <T x={GRID_X + 7 * COL + 4} y={490} s={14.6} font="mono" ls={6} c="#42483e" nowrap>WEEK 2</T>
        {Array.from({ length: 14 }, (_, i) => (
          <T key={i} x={GRID_X + i * COL + 4} y={517} s={13.65} font="mono" c="#596055" nowrap>{String(i + 1).padStart(2, "0")}</T>
        ))}
        <svg className="df-abs" viewBox="0 0 1440 918" preserveAspectRatio="none" style={{ left: 0, top: 0, width: "100%", height: "100%" }} aria-hidden="true">
          {Array.from({ length: 15 }, (_, i) => (
            <line key={`v${i}`} x1={GRID_X + i * COL} x2={GRID_X + i * COL} y1={GRID_Y} y2={GRID_Y + ROW_H * 4} stroke={i === 0 || i === 7 || i === 14 ? "#9aa08f" : "#d3d6c8"} strokeWidth="1" />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={`h${i}`} x1={GRID_X} x2={GRID_X + COL * 14} y1={GRID_Y + i * ROW_H} y2={GRID_Y + i * ROW_H} stroke="#c7cabe" strokeWidth="1" />
          ))}
        </svg>
        {GANTT.map((g, i) => {
          const bx = GRID_X + (g.s - 1) * COL + 3.65;
          const bw = (g.e - g.s + 1) * COL - 7.3;
          const by = GRID_Y + i * ROW_H + 13.7;
          return (
            <div key={g.name}>
              <T x={96} y={550 + i * ROW_H} s={25.35} wt={600} ls={-1} c={INK} nowrap>{g.name}</T>
              <T x={96} y={583 + i * ROW_H} s={15.6} c="#41493c" nowrap>{g.sub}</T>
              <B x={bx} y={by} w={bw} h={46.8} r={24} bg={g.hi ? LIME : INK} border={g.hi ? `2px solid ${INK}` : undefined} />
              <T x={bx + 22} y={by + 15.5} s={17.55} wt={500} c={g.hi ? INK : FG} nowrap>{g.name}</T>
            </div>
          );
        })}
      </Stage>

      {/* 06 — Process + logo (artwork is PNG) */}
      <Stage id="process" label="Process and logo" h={2996} bg={GRAPHITE}>
        <Art src="process-1" y={0} />
        <Art src="process-2" y={1500} alt="DriveFusion logo construction, app icon and the icon on an iPhone home screen" />
        <Watermark x={490} y={31} w={950} s={214}>PROCESS</Watermark>
        <T as="h2" x={96} y={202} w={660} s={62} wt={600} ls={-3} lh={64}>
          Four phases.<br />One flow at a time.
        </T>
        <T x={776} y={279} w={568} s={23} lh={34} c={FG2}>
          Each phase handed the next one something to build on: a map of the accounts, a rule for uploads, the screens, then the states for when things go wrong.
        </T>
        {PHASES.map((p) => (
          <div key={p.n}>
            <B x={p.x} y={p.y} w={305} h={330} r={28} bg={p.hi ? LIME : "#1b1b22"} border={p.hi ? undefined : "1px solid #2a2b31"} />
            <T x={p.x + 32} y={p.y + 32} s={15.6} font="mono" ls={4} c={p.hi ? INK : LIME} nowrap>{p.n}</T>
            <T as="h3" x={p.x + 32} y={p.y + 69} w={241} s={35.1} wt={600} ls={-2} c={p.hi ? INK : FG}>{p.t}</T>
            <B x={p.x + 32} y={p.y + 123} w={241} h={1} bg={p.hi ? "rgba(16,17,18,0.3)" : "#37393f"} />
            {p.items.map(([label, y]) => (
              <T key={label} x={p.x + 32} y={y} w={241} s={18.5} lh={27} c={p.hi ? "#28351d" : FG2}>{label}</T>
            ))}
          </div>
        ))}
        {[
          { x: 96, big: "50+", d: "screens and states, all in one 390 × 844 frame" },
          { x: 529, big: "15", d: "color tokens, each with a single job" },
          { x: 962, big: "3", d: "ownership colors that never double as status colors" },
        ].map((s) => (
          <div key={s.big}>
            <T x={s.x} y={862} s={104} wt={600} ls={-4} lh={104} c={LIME} nowrap>{s.big}</T>
            <T x={s.x} y={974} w={380} s={20} lh={26} c={FG2}>{s.d}</T>
          </div>
        ))}
        <Watermark x={-10} y={1160} w={539} s={214}>LOGO</Watermark>
        <T x={116} y={1428} w={721} s={28.8} font="inter" wt={500} lh={38} c={FG2}>
          Three nodes join one stroke and resolve into a single lime point: many Google Drives, one interface.
        </T>
      </Stage>

      {/* 07 — Color and type */}
      <Stage id="color-type" label="Color and typography" h={1714} bg={LIME}>
        <T x={1201} y={65} w={143} s={16} font="mono" ls={4} c="#3d5700" al="right" nowrap>COLOR AND TYPE</T>
        <T x={96} y={103} s={411.4} wt={600} ls={-4} lh={514} c={INK} nowrap deco as="div">Aa</T>
        <T as="h2" x={739} y={103} s={55} font="mono" wt={700} ls={4} c={INK} nowrap>Typography</T>
        <T x={637} y={253} w={707} s={54.9} wt={600} ls={-2} c={INK} al="right" nowrap>Geist + Geist Mono</T>
        <T x={658} y={346} w={686} s={34.3} lh={51} c="#28351d" al="right">
          Tight tracking on display sizes. Tabular numerals keep storage figures aligned.
        </T>
        <B x={523} y={749} w={1250} h={263} r={48} bg="#b4b4bd" />
        <B x={-294} y={867} w={1214} h={263} r={48} bg="#0b0b0d" />
        <B x={-296} y={1247} w={975} h={263} r={48} bg="#131316" />
        <B x={474} y={1350} w={974} h={263} r={48} bg="#f4f4f5" />
        {SWATCHES.map((s) => (
          <div key={s.name}>
            <T x={s.x} y={s.y} w={327} s={20} wt={700} ls={7} c={s.ink} nowrap>{s.name}</T>
            <T x={s.x} y={s.y + 30} w={327} s={20} ls={7} c={s.ink} nowrap>{s.role}</T>
            <T x={s.x} y={s.y + 56} w={327} s={20} font="mono" ls={7} c={s.ink} nowrap>{s.hex}</T>
            <T x={s.x} y={s.y + 80} w={327} s={20} lh={24} c={s.ink}>{s.why}</T>
          </div>
        ))}
      </Stage>

      {/* 08 — User flow */}
      <Stage id="user-flow" label="User flow" h={1986} bg={CREAM}>
        <Watermark x={350} y={-26} w={1090} s={214} c="#aaaaaa">USERFLOW</Watermark>
        <T as="h2" x={96} y={142} w={660} s={62} wt={600} ls={-3} lh={64} c={INK}>
          One hub.<br />Five ways in.
        </T>
        <T x={776} y={211} w={568} s={23} lh={34} c="#343b32">
          After setup, everything starts from Home. Search, Files, Upload, Storage and Settings each open a short path, and every failure has its own way back.
        </T>
        <svg className="df-abs" viewBox="0 0 1440 1986" preserveAspectRatio="none" style={{ left: 0, top: 0, width: "100%", height: "100%" }} aria-hidden="true">
          {FLOW.paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#b9baa9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {FLOW.dots.map((d) => (
            <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="5" fill={d.hi ? LIME : INK} stroke={d.hi ? INK : "none"} strokeWidth="1.5" />
          ))}
        </svg>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }} aria-label="User flow steps">
          {FLOW_PILLS.map(([label, x, y, w]) => {
            const hi = label === "Upload";
            const root = label === "Open app";
            return (
              <li
                key={label}
                className="df-abs df-pill"
                style={{
                  left: q(x),
                  top: q(y),
                  width: q(w),
                  height: q(48),
                  borderRadius: q(100),
                  background: hi ? LIME : root ? "#cdccc0" : "#dddcd0",
                  border: hi ? `2px solid ${INK}` : "1px solid #cbcabd",
                  color: INK,
                  fontSize: q(20),
                  fontWeight: hi || root ? 600 : 500,
                }}
              >
                {label}
              </li>
            );
          })}
        </ul>
      </Stage>

      {/* 09 — Wireframes (artwork is PNG) */}
      <Stage id="wireframes" label="Wireframes" h={2354} bg={GRAPHITE}>
        <Art src="wireframes-1" y={0} alt="Grayscale wireframes of the onboarding, account setup, home, storage and settings screens" />
        <Art src="wireframes-2" y={1177} />
      </Stage>

      {/* 10 — Final screens (artwork is PNG) */}
      <Stage id="screens" label="Final screens" h={5310} bg={GRAPHITE}>
        <Art src="screens-1" y={0} alt="Final DriveFusion screens: onboarding, multiple sign-ins, upload priority and home" />
        <Art src="screens-2" y={1770} />
        <Art src="screens-3" y={3540} />
        <Watermark x={24} y={0} w={813} s={214} c="#e3e4de" o={1}>SCREEN</Watermark>
        <T x={800} y={361} w={587} s={328} wt={600} lh={104} c="#454649" nowrap deco as="div">50+</T>
        {SCREEN_CAPTIONS.map((c) => (
          <div key={c.t}>
            <T as="h3" x={c.tx} y={c.ty} w={c.tw} s={54} wt={600} lh={29} c="#000000" al="center">{c.t}</T>
            <T x={c.dx} y={c.dy} w={c.dw} s={32} lh={29} c={c.dc} al="center">{c.d}</T>
          </div>
        ))}
      </Stage>

      {/* 11 — Thank you */}
      <Stage id="thank-you" label="Thank you and contact" h={901} bg={GRAPHITE}>
        <T as="h2" x={80} y={96} s={220} wt={600} ls={-5} lh={210} nowrap>Thank you.</T>
        <img className="df-abs" src={png("app-icon")} alt="DriveFusion app icon" style={{ left: q(80), top: q(549), width: q(110), height: q(110) }} />
        <T x={80} y={687} w={560} s={24} lh={34} c={FG2}>
          Thanks for viewing the DriveFusion case study. If you have a project, a question or feedback, I’d like to hear from you.
        </T>
        <B x={800} y={346} w={560} h={443} r={28} bg="#1b1b22" border="1px solid #2a2b31" />
        <T x={841} y={387} s={40} wt={600} ls={-2} nowrap>Khaled Ammar</T>
        <T x={841} y={437} s={15} font="mono" ls={4} c={LIME} nowrap>[UI/UX Designer]</T>
        {[
          { label: "EMAIL", value: "Khaledammartz@gmail.com", href: "mailto:Khaledammartz@gmail.com", y: 502 },
          { label: "PORTFOLIO", value: "khaledammar-portfolio.vercel.app/", href: "https://khaledammar-portfolio.vercel.app/", y: 599 },
          { label: "LINKEDIN", value: "linkedin.com/in/khaled-ammar-a66a94340/", href: "https://linkedin.com/in/khaled-ammar-a66a94340/", y: 696 },
        ].map((r) => (
          <div key={r.label}>
            <B x={841} y={r.y - 23} w={480} h={1} bg="#2a2b31" />
            <T x={841} y={r.y} s={14} font="mono" ls={6} c={FG3} nowrap>{r.label}</T>
            <T x={841} y={r.y + 22} s={24} wt={500} href={r.href} nowrap>{r.value}</T>
          </div>
        ))}
      </Stage>
    </main>
  );
}