"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Instrument_Serif, Inter, Geist_Mono } from "next/font/google";

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* ------------------------------------------------------------------ */
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-eacf-serif" });
const sans = Inter({ subsets: ["latin"], variable: "--font-eacf-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-eacf-mono" });

const F = { serif: "font-(family-name:--font-eacf-serif)", mono: "font-(family-name:--font-eacf-mono)" };
const wrap = "mx-auto w-full max-w-[1180px] px-5 sm:px-8";

/* ------------------------------------------------------------------ */
/* Edit these                                                          */
/* ------------------------------------------------------------------ */
// Put real assets in /public and set the paths. Leave null to show the placeholder.
const APP_SCREENSHOT: string | null = null; // e.g. "/images/eacf/app-screenshot.png"
const APP_VIDEO: string | null = null; // e.g. "/images/eacf/app-demo.mp4" (screen recording of the Windows app)

// Replace these placeholders with your real links (GitHub Releases, GitHub repo, Google Drive, etc.)
const LINKS = {
  exe: "https://github.com/your-username/eacf/releases/latest", // Windows .exe, e.g. a GitHub Releases asset
  repo: "https://github.com/your-username/eacf", // source code
  models: "https://drive.google.com/drive/folders/your-models-folder", // trained model weights
  dataset: "https://drive.google.com/drive/folders/your-dataset-folder", // annotated datasets
};

const ME = {
  name: "Khaled Ammar", // <- change
  role: "CSE graduate · Computer vision & ML",
  photo: "/images/designer.png", // e.g. "/images/me.jpg" (420 × 525)
  bio: "I am a Computer Science and Engineering graduate from Premier University, Chattogram. For EACF, my bachelor thesis, I built the annotated flowchart dataset, trained and compared five object detectors, designed the fusion method, and packaged it into a Windows prototype.",
  objective: "To build machine learning systems that are honest about their limits, and to join a team where careful evaluation matters as much as the headline number.",
  skills: ["Python", "PyTorch", "Ultralytics YOLO", "Object detection", "Ensemble learning", "OpenCV", "Data annotation", "TypeScript", "Next.js"],
  links: [
    { l: "Email", h: "mailto:you@example.com" },
    { l: "GitHub", h: "https://github.com/" },
    { l: "LinkedIn", h: "https://linkedin.com/" },
  ],
};

const META = [
  { l: "Type", v: "Bachelor thesis · CSE" },
  { l: "University", v: "Premier University, Chattogram" },
  { l: "Team", v: "3 authors · supervised by Mohammad Hasan" },
  { l: "Year", v: "2026" },
];

/* ------------------------------------------------------------------ */
/* Data (all numbers are from the thesis)                              */
/* ------------------------------------------------------------------ */
const stats = [
  { v: "840", l: "annotated images", n: "750 for training + 90 independent test images" },
  { v: "236", l: "configurations per test subset", n: "5 single models, 208 classical ensembles, 23 EACF" },
  { v: "0.4628", l: "EACF mAP@0.5:0.95", n: "with cross-fitted leaders on the combined test set" },
  { v: "+0.0277", l: "over best single model", n: "Faster R-CNN scored 0.4350" },
];

const faults = [
  { c: "missing_start", d: "Expected start symbol is absent" },
  { c: "missing_end", d: "Expected termination symbol is absent" },
  { c: "missing_label", d: "A component or connection lacks its label" },
  { c: "wrong_branch_count", d: "A decision has the wrong number of branches" },
  { c: "dead_end_node", d: "A path stops where the flow should continue" },
  { c: "missing_arrow", d: "A directional connection is absent" },
];

const rules = [
  {
    k: "Rule 1",
    t: "The leader detects: keep it",
    d: "Every leader box above the leader threshold goes into the result exactly as it is. It is never fused or moved. Support boxes that overlap it are ignored, because the region is already covered.",
    chips: [["Leader", "finds a fault", "teal"], ["Supports", "ignored here", "mute"], ["Result", "leader box unchanged", "amber"]],
  },
  {
    k: "Rule 2",
    t: "The leader misses: supports can add",
    d: "If no leader box covers a region but at least K different supporting models agree on the same class there, their boxes are merged by a score-weighted average and added. With fewer than K models, the cluster is dropped. One support model alone has no power.",
    chips: [["Leader", "sees nothing", "mute"], ["Supports", "≥ K agree", "teal"], ["Result", "fused box added", "amber"]],
  },
  {
    k: "Rule 3",
    t: "The leader disagrees: override only with strong proof",
    d: "Leader boxes of class A are replaced by a fused class-B box only if at least K supports are confident, the fused score beats every overlapping leader box, and no other support backs class A in that region.",
    chips: [["Leader", "says class A", "mute"], ["Supports", "confident, say B", "teal"], ["Result", "replaced only if all guards pass", "amber"]],
  },
];

// Table 4.6, thesis: dominant leader per fault class (in-sample selection, 11 of 16 combinations each)
const leaders = [
  { c: "missing_start", m: "YOLOv8l", ap: 0.6474 },
  { c: "missing_end", m: "YOLO26m", ap: 0.5106 },
  { c: "missing_label", m: "RT-DETRv2", ap: 0.4781 },
  { c: "wrong_branch_count", m: "Faster R-CNN", ap: 0.5526 },
  { c: "dead_end_node", m: "YOLO26m", ap: 0.5679 },
  { c: "missing_arrow", m: "RT-DETRv2", ap: 0.068 },
];

// Table 4.13, whole Dataset 2 (90 images, 154 fault boxes)
const methods = [
  { n: "Confidence-weighted voting", s: "4 models", map: 0.4841, ds: 0.5455, tp: 90, fp: 11, fn: 64 },
  { n: "Weighted Boxes Fusion", s: "4 models", map: 0.4746, ds: 0.5291, tp: 91, fp: 18, fn: 63 },
  { n: "EACF, cross-fitted", s: "4 models, K=2", map: 0.4628, ds: 0.5155, tp: 100, fp: 40, fn: 54, hl: true },
  { n: "EACF, in-sample", s: "optimistic", map: 0.4848, ds: 0.4899, tp: 97, fp: 44, fn: 57, warn: true },
  { n: "Selective Box Fusion", s: "3 models", map: 0.4746, ds: 0.4862, tp: 88, fp: 27, fn: 66 },
  { n: "Faster R-CNN", s: "best single model", map: 0.435, ds: 0.4444, tp: 104, fp: 80, fn: 50 },
];

// Table 4.4, mAP@0.5:0.95 on Dataset 2
const dh = [
  { m: "Faster R-CNN", d: 0.5353, h: 0.3106 },
  { m: "RT-DETRv2", d: 0.4487, h: 0.2103 },
  { m: "YOLOv8l", d: 0.453, h: 0.1251 },
  { m: "RT-DETR-L", d: 0.4701, h: 0.0343 },
  { m: "YOLO26m", d: 0.5082, h: 0.0273 },
];

const family: Record<string, string> = {
  YOLOv8l: "One-stage CNN",
  YOLO26m: "One-stage CNN",
  "RT-DETR-L": "Real-time transformer",
  "RT-DETRv2": "Real-time transformer",
  "Faster R-CNN": "Two-stage CNN",
};

const tone: Record<string, string> = {
  teal: "border-[#2DD4BF]/40 bg-[#2DD4BF]/10 text-[#7EF0E1]",
  amber: "border-[#F5A524]/50 bg-[#F5A524]/10 text-[#FFD08A]",
  mute: "border-white/15 bg-white/5 text-white/60",
};

/* ------------------------------------------------------------------ */
/* Hooks and small blocks                                              */
/* ------------------------------------------------------------------ */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`transition duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 ${seen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}>
      {children}
    </div>
  );
}

function CountUp({ value }: { value: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const m = value.match(/^([^\d]*)([\d.]+)(.*)$/)!;
  const end = parseFloat(m[2]);
  const dec = (m[2].split(".")[1] || "").length;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min((t - t0) / 1300, 1);
      setN(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, end]);
  return <span ref={ref}>{m[1]}{n.toFixed(dec)}{m[3]}</span>;
}

/* A bar that grows when it scrolls into view */
function Bar({ pct, className, track, h = "h-3" }: { pct: number; className: string; track: string; h?: string }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`${h} overflow-hidden rounded-full ${track}`}>
      <div className={`h-full rounded-full transition-[width] duration-1000 ease-out motion-reduce:transition-none ${className}`} style={{ width: seen ? `${pct}%` : "0%" }} />
    </div>
  );
}

function Eyebrow({ n, children, dark = false }: { n: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`${F.mono} flex items-center gap-3 text-xs font-semibold tracking-[0.12em] ${dark ? "text-[#F5A524]" : "text-[#0E8F83]"}`}>
      <span className={`h-px w-8 ${dark ? "bg-[#F5A524]" : "bg-[#0E8F83]"}`} />
      {n} · {children}
    </p>
  );
}

function H2({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <h2 className={`${F.serif} mt-4 text-4xl leading-[1.05] sm:text-6xl ${dark ? "text-white" : "text-[#0B1B20]"}`}>{children}</h2>;
}

const ICON = {
  download: "M12 3v12M7 10l5 5 5-5M4 20h16",
  github: "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22",
};

/* External link styled as a pill button (opens in a new tab) */
function ExtLink({ href, icon, children, tone = "solid" }: { href: string; icon: keyof typeof ICON; children: React.ReactNode; tone?: "solid" | "dark" | "ghost" }) {
  const t = {
    solid: "bg-[#F5A524] text-[#07161B] hover:bg-[#FFC766]",
    dark: "bg-[#07161B] text-white hover:bg-[#0E8F83]",
    ghost: "border border-white/25 text-white hover:border-[#7EF0E1] hover:text-[#7EF0E1]",
  }[tone];
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={`inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-bold transition ${t}`}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[icon]} /></svg>
      {children}
    </a>
  );
}

function Fig({ src, w, h, alt, cap, dark = false }: { src: string; w: number; h: number; alt: string; cap: string; dark?: boolean }) {
  return (
    <figure className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-black/10 bg-white p-3 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.5)]">
        <Image src={src} width={w} height={h} alt={alt} sizes="(max-width: 1024px) 100vw, 1100px" className="h-auto w-full" />
      </div>
      <figcaption className={`${F.mono} text-[11px] tracking-wider ${dark ? "text-white/50" : "text-[#5B6F73]"}`}>{cap}</figcaption>
    </figure>
  );
}

/* Flowchart with fault boxes. Used in the hero and in the app demo. */
function FlowSvg({ show = true, scan = false }: { show?: boolean; scan?: boolean }) {
  const line = "#8FB5B9";
  const box = (i: number, x: number, y: number, w: number, h: number, c: string, t: string, tx: number, ty: number, anchor: "start" | "end" = "start") => (
    <g className={show ? "eacf-pop" : "opacity-0"} style={{ animationDelay: `${0.5 + i * 0.35}s` }}>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={c} fillOpacity="0.12" stroke={c} strokeWidth="2" strokeDasharray="5 3" className={show ? "eacf-breathe" : ""} />
      <text x={tx} y={ty} fill={c} fontSize="10" fontFamily="ui-monospace, monospace" fontWeight="700" textAnchor={anchor}>{t}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 440 470" role="img" aria-label="Illustration of a flowchart with detected faults" className="h-auto w-full">
      <g fill="none" stroke={line} strokeWidth="1.6">
        <rect x="140" y="20" width="140" height="44" rx="22" />
        <path d="M210 64V104" />
        <rect x="130" y="104" width="160" height="50" rx="6" />
        <path d="M120 244 210 194 300 244 210 294Z" />
        <path d="M210 294V340" />
        <rect x="130" y="340" width="160" height="46" rx="6" />
        <path d="M300 244H358" />
      </g>
      <g fill="#D7EAEC" fontSize="12" fontFamily="ui-sans-serif, system-ui" textAnchor="middle">
        <text x="210" y="46">Start</text>
        <text x="210" y="134">Read n</text>
        <text x="210" y="248">n &gt; 0 ?</text>
        <text x="210" y="368">Print n</text>
      </g>
      {box(0, 178, 158, 64, 32, "#FF6B5E", "missing_arrow", 250, 174)}
      {box(1, 346, 220, 70, 48, "#F5A524", "dead_end_node", 330, 214)}
      {box(2, 130, 402, 160, 50, "#2DD4BF", "missing_end", 130, 396)}
      {scan && <rect x="0" y="0" width="440" height="3" fill="#7EF0E1" className="eacf-scan" />}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Pipeline diagram (always shown as the full pipeline)                */
/* ------------------------------------------------------------------ */
const OVERVIEW = 7; // always show the full pipeline
const PK_COLOR: Record<string, string> = { ink: "#1c2030", violet: "#a855f7", blue: "#3b82f6", orange: "#ea8a1e", green: "#5f7f45" };

const StageCtx = createContext(-1);
type Kind = "up" | "pop" | "left" | "fade" | "rise";

/* One reveal cue: appears when the stage reaches `step`, recedes once a later stage is presented */
function Rv({ step, delay = 0, kind = "up", vars, extra, children }: { step: number; delay?: number; kind?: Kind; vars?: Record<string, string | number>; extra?: Record<string, unknown>; children: React.ReactNode }) {
  const stage = useContext(StageCtx);
  const on = stage >= step;
  const past = on && stage !== OVERVIEW && stage > step;
  return (
    <g data-rv={kind} data-on={on} data-past={past} style={{ "--d": `${delay}ms`, ...vars } as CSSProperties} {...extra}>
      {children}
    </g>
  );
}

function Tx({ x, y, s = 16, w = 500, a = "middle", f = "#111", children }: { x: number; y: number; s?: number; w?: number; a?: "start" | "middle"; f?: string; children: React.ReactNode }) {
  return <text x={x} y={y} fontSize={s} fontWeight={w} textAnchor={a} fill={f}>{children}</text>;
}

/* The little flowchart used in the input and output panels (input coordinates + offset) */
function Chart({ dx, dy, mk = "eacf-ahs" }: { dx: number; dy: number; mk?: string }) {
  const box = { fill: "#B8D4F0", stroke: "#111", strokeWidth: 2 };
  const ln = { fill: "none", stroke: "#111", strokeWidth: 1.8, markerEnd: `url(#${mk})` };
  return (
    <g transform={`translate(${dx} ${dy})`}>
      <rect x="106" y="401" width="80" height="38" rx="19" {...box} />
      <rect x="106" y="463" width="80" height="38" {...box} />
      <path d="M106 562 146 536 186 562 146 590Z" {...box} />
      <rect x="106" y="630" width="80" height="38" {...box} />
      <rect x="106" y="693" width="80" height="38" rx="19" {...box} />
      <rect x="187" y="577" width="80" height="38" {...box} />
      <path d="M146 439V454" {...ln} />
      <path d="M146 590V621" {...ln} />
      <path d="M146 668V684" {...ln} />
      <path d="M186 562H228V568" {...ln} />
      <path d="M227 615V650H197" {...ln} />
      <path d="M106 649H66V482H97" {...ln} />
    </g>
  );
}

const PRE_ICON = [
  "M20 12a8 8 0 1 1-3-6.2M20 4v5h-5",
  "M4 4h16v16H4zM12 4v16M4 12h16",
  "M8 5h8l3 14H5z",
  "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z",
  "M4 7h16M4 12h16M4 17h16M9 5v4M15 10v4M8 15v4",
  "M4 12h16",
  "M5 19l5-5M19 5l-5 5M14 5h5v5M10 19H5v-5",
  "M4 5h16v14H4zM8 9h8v6H8z",
];
const PRE_LABEL: [string, string?, ("s" | "b")?][] = [
  ["Image Orientation", "Tilt", "s"], ["Transparency", "→ white", "s"], ["Page detect", "+ perspective", "s"],
  ["Background and", "shadow", "b"], ["Denoise"], ["Contrast Adjustment"], ["Stroke Thickening"], ["Resize"], ["Padding", "1024²", "s"],
];
const LABEL_Y = [191, 289, 387, 485, 584, 679, 777, 875, 973];
const MODELS = ["YOLOv8l", "YOLO26m", "RT-DETRv2", "RT-DETR-L", "Faster R-CNN"];
const FUS: [string, string?][] = [["Or / Union"], ["Confidence-Weighted", "Voting"], ["Weighted Boxes", "Fusion (WBF)"], ["Soft-NMS"], ["Hard-NMS"], ["Non-Maximum", "Weighted (NMW)"], ["Box Voting"], ["Selective Box Fusion"], ["EACF"]];
const FUS_Y = [678, 716, 775, 833, 872, 911, 969, 1008, 1047];
const FUS_H = [26, 46, 46, 26, 26, 46, 26, 26, 26];
const MCY = FUS_Y.map((y, i) => y + FUS_H[i] / 2);
const DET_Y = [219, 266, 313, 360, 407];
const POOL_Y = [732, 779, 826, 873, 920];

/* ---------- connectors ---------- */
type Conn = { key: string; d: string; step: number; delay: number; mesh?: boolean; arrow?: boolean; active?: boolean; muted?: boolean; morph?: boolean };

function buildConnections(am: number, sel: boolean[]): Conn[] {
  const c: Conn[] = [
    { key: "in-pre", step: 1, delay: 0, arrow: true, d: "M287 563H357" },
    { key: "pre-dia", step: 2, delay: 0, arrow: true, d: "M497 567H549" },
  ];
  DET_Y.forEach((y, i) => {
    c.push({ key: `dia-m${i}`, step: 3, delay: i * 70, arrow: true, d: `M640 514V${y}H720` });
    c.push({ key: `m${i}-ip`, step: 3, delay: 1250 + i * 90, arrow: true, d: `M862 ${y}H996` });
  });
  c.push({ key: "dia-pool", step: 4, delay: 0, arrow: true, d: "M640 620V826H715" });
  POOL_Y.forEach((py, i) =>
    MCY.forEach((my, j) =>
      c.push({ key: `mesh-${i}-${j}`, step: 4, delay: 1550 + j * 110 + i * 35, mesh: true, muted: !sel[i], active: sel[i] && j === am, d: `M861 ${py}C890 ${py} 890 ${my} 918 ${my}` }),
    ),
  );
  c.push({ key: "ip-fin", step: 5, delay: 0, arrow: true, d: "M1133 295H1238V353" });
  // Techniques above the final box feed its left edge; the others come in from below.
  c.push({ key: "ens-fin", step: 5, delay: 120, arrow: true, morph: true, active: true, d: MCY[am] < 770 ? `M1127 ${MCY[am]}H1160` : `M1127 ${MCY[am]}H1238V779` });
  c.push({ key: "fin-out", step: 6, delay: 0, arrow: true, d: "M1317 563H1361" });
  return c;
}

// Packets ride the connectors to show data moving through the pipeline.
const PACKETS: { key: string; tone: string; dur: number; off: number }[] = [
  { key: "in-pre", tone: "ink", dur: 1.8, off: 0 },
  { key: "pre-dia", tone: "violet", dur: 1.6, off: 0.4 },
  ...DET_Y.map((_, i) => ({ key: `dia-m${i}`, tone: "violet", dur: 2.4, off: i * 0.25 })),
  ...DET_Y.map((_, i) => ({ key: `m${i}-ip`, tone: "blue", dur: 1.6, off: 0.3 + i * 0.3 })),
  { key: "dia-pool", tone: "violet", dur: 2.6, off: 0.6 },
  ...POOL_Y.map((_, i) => ({ key: `active-${i}`, tone: "orange", dur: 1.4, off: i * 0.18 })),
  { key: "ip-fin", tone: "blue", dur: 2.2, off: 0.2 },
  { key: "ens-fin", tone: "orange", dur: 2.2, off: 0.9 },
  { key: "fin-out", tone: "green", dur: 1.6, off: 0.4 },
];

const PIPE_CSS = `
.pl-svg{--ease-out:cubic-bezier(.22,1,.36,1);--ease-draw:cubic-bezier(.65,0,.35,1)}
/* reveals */
.pl-svg [data-rv]{transition:opacity .9s var(--ease-out) var(--d,0ms),transform 1.1s var(--ease-out) var(--d,0ms);will-change:opacity,transform}
.pl-svg [data-rv=pop]{transform-box:fill-box;transform-origin:center}
.pl-svg [data-pool]{cursor:pointer}
.pl-svg [data-pool][data-sel=false]{opacity:.35;filter:grayscale(1)}
.pl-svg [data-rv][data-on=false]{opacity:0;pointer-events:none;transition-duration:.35s;transition-delay:0s}
.pl-svg [data-rv=up][data-on=false]{transform:translateY(14px)}
.pl-svg [data-rv=rise][data-on=false]{transform:translateY(28px)}
.pl-svg [data-rv=left][data-on=false]{transform:translateX(-16px)}
.pl-svg [data-rv=pop][data-on=false]{transform:scale(.92)}
/* connectors */
.pl-svg .dash{fill:none;stroke:#1c2030;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;transition:stroke .5s ease,stroke-width .5s ease,opacity .5s ease,d .7s var(--ease-out)}
.pl-svg .dash[data-on=true]{animation:pl-march 1.1s linear infinite}
@keyframes pl-march{to{stroke-dashoffset:-13}}
@keyframes pl-march-mesh{to{stroke-dashoffset:-8}}
.pl-svg .conn{transition:opacity .9s ease}
.pl-svg .conn[data-variant=mesh] .dash{stroke:#3a4054;stroke-width:1.1;stroke-dasharray:4 4;opacity:.45}
.pl-svg .conn[data-variant=mesh] .dash[data-on=true]{animation:none}
.pl-svg .conn[data-variant=mesh][data-state=active] .dash[data-on=true]{animation:pl-march-mesh .9s linear infinite}
.pl-svg .conn[data-state=active] .dash{stroke:#d9771f;opacity:1;stroke-width:2.2}
.pl-svg .conn[data-variant=mesh][data-state=active] .dash{stroke-width:1.8}
.pl-svg .conn[data-state=muted] .dash{opacity:.1}
.pl-svg .port{fill:#1c2030;opacity:0;transition:opacity .6s ease,fill .4s ease,r .4s var(--ease-out)}
.pl-svg .port[data-on=true]{opacity:1}
.pl-svg .port[data-on=true][data-hot=false]{opacity:.3}
.pl-svg .port[data-hot=true]{fill:#d9771f;r:4}
.pl-svg .packet{filter:drop-shadow(0 0 4px currentColor)}
/* ensemble techniques: cycling highlight */
.pl-svg [data-method]{cursor:pointer;translate:0 0}
.pl-svg [data-method][data-on=true]{transition:opacity .9s var(--ease-out) var(--d,0ms),transform 1.1s var(--ease-out) var(--d,0ms),translate .6s var(--ease-out),filter .6s ease}
.pl-svg [data-method][data-active=true]{translate:5px 0;filter:brightness(1.08) saturate(1.25) drop-shadow(0 0 5px rgba(234,140,30,.8))}
.pl-svg [data-pool]:focus-visible,.pl-svg [data-method]:focus-visible{outline:2px solid #F5A524;outline-offset:2px}
/* ambient highlights */
.pl-svg [data-card][data-on=true]{animation:pl-card 5.4s ease-in-out infinite;animation-delay:calc(var(--i)*.6s + 2s)}
.pl-svg [data-card][data-on=true] .pl-cardr{animation:pl-cardr 5.4s ease-in-out infinite;animation-delay:calc(var(--i)*.6s + 2s)}
@keyframes pl-card{0%,16%,100%{filter:drop-shadow(0 0 0 rgba(29,154,161,0))}6%{filter:drop-shadow(0 0 5px rgba(29,154,161,.8))}}
@keyframes pl-cardr{0%,16%,100%{stroke:#4B5563}6%{stroke:#1d9aa1}}
.pl-svg [data-glow=true]{animation:pl-glow 2.8s ease-in-out infinite}
@keyframes pl-glow{0%,100%{filter:drop-shadow(0 0 0 rgba(168,85,247,0))}50%{filter:drop-shadow(0 0 12px rgba(168,85,247,.7))}}
.pl-svg .pl-shine{transform:translateX(-80px)}
.pl-svg [data-shine=true] .pl-shine{animation:pl-shine 3.6s var(--ease-draw) infinite;animation-delay:calc(var(--i)*.3s + 1.8s)}
@keyframes pl-shine{0%{transform:translateX(-80px)}40%,100%{transform:translateX(150px)}}
.pl-svg [data-breathe-blue=true]{animation:pl-bb 3.4s ease-in-out infinite 2.2s}
@keyframes pl-bb{0%,100%{filter:drop-shadow(0 0 0 rgba(59,130,246,0))}50%{filter:drop-shadow(0 0 10px rgba(59,130,246,.6))}}
.pl-svg [data-breathe=true]{animation:pl-bg 3.4s ease-in-out infinite 1.6s}
@keyframes pl-bg{0%,100%{filter:drop-shadow(0 0 0 rgba(90,120,60,0))}50%{filter:drop-shadow(0 0 12px rgba(90,120,60,.65))}}
.pl-svg [data-blink=true]{animation:pl-blink 1.8s ease-in-out infinite 2s}
@keyframes pl-blink{0%,100%{filter:drop-shadow(0 0 0 rgba(255,0,0,.8))}50%{filter:drop-shadow(0 0 6px rgba(255,0,0,.9))}}
.pl-svg [data-nudge][data-on=true]{animation:pl-nudge 2s ease-in-out infinite 2s}
@keyframes pl-nudge{0%,100%{translate:0 0}50%{translate:-4px 1px}}
@media (prefers-reduced-motion:reduce){
  .pl-svg [data-rv],.pl-svg .dash,.pl-svg .conn{transition-duration:.01ms!important;transition-delay:0s!important}
  .pl-svg *{animation:none!important}
}
`;

/* ------------------------------------------------------------------ */
/* Mobile / tablet pipeline: a vertical flow instead of the wide SVG   */
/* ------------------------------------------------------------------ */
const MCOL = ["#6b7280", "#2f6f73", "#a855f7", "#3b82f6", "#ea8a1e", "#5f7f45", "#cc0000"];
const FUS_LABEL = FUS.map(([a, b]) => (b ? `${a} ${b}` : a));
const PRE_SHORT = PRE_LABEL.map(([a, b]) => (b ? `${a} ${b}` : a));

const MOBILE_CSS = `
.pm-rail{background:linear-gradient(180deg,color-mix(in srgb,var(--pk) 60%,transparent) 50%,transparent 50%);background-size:2px 12px;animation:pm-march .7s linear infinite}
.pm-rail::after{content:"";position:absolute;left:50%;top:0;width:8px;height:8px;margin-left:-4px;border-radius:9999px;background:var(--pk);box-shadow:0 0 10px var(--pk);animation:pm-dot 2.4s ease-in-out infinite}
@keyframes pm-march{to{background-position:0 12px}}
@keyframes pm-dot{0%{top:0;opacity:0}15%{opacity:1}85%{opacity:1}100%{top:calc(100% - 8px);opacity:0}}
.pm-glow{animation:pl-glow 2.8s ease-in-out infinite}
.pm-bb{animation:pl-bb 3.4s ease-in-out infinite}
.pm-green{animation:pl-bg 3.4s ease-in-out infinite}
.pm-blink{animation:pm-blink 1.8s ease-in-out infinite}
@keyframes pm-blink{0%,100%{opacity:1}50%{opacity:.35}}
.pm-live{animation:pm-pulse 1.6s ease-in-out infinite}
@keyframes pm-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.6);opacity:.4}}
@media (prefers-reduced-motion:reduce){
  .pm-rail,.pm-glow,.pm-bb,.pm-green,.pm-blink,.pm-live{animation:none!important}
  .pm-rail::after{display:none}
}
`;

function MStage({ n, title, note, color, last = false, children }: { n: string; title: string; note: string; color: string; last?: boolean; children: React.ReactNode }) {
  return (
    <Reveal className={`relative pl-12 ${last ? "" : "pb-10"}`}>
      {!last && <span aria-hidden="true" className="pm-rail absolute bottom-0 left-3.75 top-10 w-0.5" style={{ "--pk": color } as CSSProperties} />}
      <span className={`${F.mono} absolute left-0 top-0 grid size-8 place-items-center rounded-full text-[11px] font-bold text-white`} style={{ background: color }}>{n}</span>
      <h4 className="text-[16px] font-semibold leading-8">{title}</h4>
      <p className="text-[13px] leading-5 text-[#1c2030]/60">{note}</p>
      <div className="mt-3">{children}</div>
    </Reveal>
  );
}

function MiniPanel({ id, fault = false }: { id: string; fault?: boolean }) {
  return (
    <div className="w-33 shrink-0 rounded-2xl bg-[#EFEFEF] p-2 sm:w-40">
      <svg viewBox="47 385 236 363" role="img" aria-label={fault ? "Flowchart with the detected fault boxed in red" : "Input flowchart with a missing arrow"} className="h-auto w-full">
        <defs>
          <marker id={id} viewBox="0 0 10 10" refX="0" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111" /></marker>
        </defs>
        <Chart dx={0} dy={0} mk={id} />
        {fault && <rect className="pm-blink" x="124" y="498" width="44" height="40" rx="3" fill="#fff" fillOpacity="0.85" stroke="#E11D1D" strokeWidth="3" />}
      </svg>
    </div>
  );
}

function MobilePipeline({ sel, activeMethod, pinned, onModel, onMethod }: { sel: boolean[]; activeMethod: number; pinned: boolean; onModel: (i: number) => void; onMethod: (j: number) => void }) {
  const live = sel.filter(Boolean).length;
  const label = `${F.mono} text-[10px] font-bold tracking-wider text-[#1c2030]/50`;
  return (
    <div className="mx-auto max-w-2xl p-5 pt-8 sm:p-8 sm:pt-10">
      <MStage n="1" title="Input flowchart image" note="A digital or handwritten flowchart enters the pipeline." color={MCOL[0]}>
        <div className="flex items-center gap-4 rounded-2xl bg-[#F6F5F1] p-3">
          <MiniPanel id="pm-ah-in" />
          <div className="space-y-2 text-[13px] leading-5">
            <p className="flex items-center gap-2 font-semibold text-[#E11D1D]"><i className="size-2 shrink-0 rounded-full bg-[#E11D1D]" />Missing arrow</p>
            <p className="text-[#1c2030]/60">Between the second step and the decision. This is the kind of fault the pipeline has to find.</p>
          </div>
        </div>
      </MStage>

      <MStage n="2" title="Preprocessing" note="Nine clean-up steps, applied to handwritten photos only." color={MCOL[1]}>
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#C4C4C4]/60 p-2">
          {PRE_SHORT.map((l, i) => (
            <div key={l} className="rounded-xl border border-[#4B5563]/40 bg-white p-2.5 text-center">
              <span className="mx-auto grid size-5 place-items-center rounded-full bg-[#2F6F6F] text-[10px] font-bold text-white">{i + 1}</span>
              <svg viewBox="0 0 24 24" className="mx-auto mt-2 size-6" fill="none" stroke="#2F6F6F" strokeWidth={i === 6 ? 3 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PRE_ICON[i]} /></svg>
              <p className="mt-2 text-[11px] font-semibold leading-4">{l}</p>
            </div>
          ))}
        </div>
      </MStage>

      <MStage n="3" title="Inference mode" note="Choose individual or ensemble-based inference. Both paths end at the final prediction." color={MCOL[2]}>
        <div className="pm-glow rounded-2xl border-2 border-[#111] bg-[#C99AE8] p-4 text-center text-sm font-semibold">
          Inference mode
          <div className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
            <span className="rounded-lg bg-white/60 py-2">A · Individual</span>
            <span className="rounded-lg bg-white/60 py-2">B · Ensemble</span>
          </div>
        </div>
      </MStage>

      <MStage n="4A" title="Individual inference" note="Five detectors run independently on the cleaned image." color={MCOL[3]}>
        <div className="space-y-2 rounded-2xl bg-[#C9C9C9]/60 p-3">
          {MODELS.map((m) => (
            <div key={m} className="flex items-center justify-between gap-3">
              <span className="rounded-xl border-2 border-[#333] bg-[#B8D4F0] px-3 py-2 text-[13px] font-semibold">{m}</span>
              <span className="flex items-center gap-1.5 text-[12px] text-[#1c2030]/60">
                Detections
                <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 5h11M8 1l4 4-4 4" /></svg>
              </span>
            </div>
          ))}
        </div>
        <div className="pm-bb mt-3 rounded-xl border-2 border-[#111] bg-[#B8D4F0] py-3 text-center text-[13px] font-semibold">Individual model predictions</div>
      </MStage>

      <MStage n="4B" title="Ensemble inference" note="The model pool is fused by nine ensemble techniques." color={MCOL[4]}>
        <p className={`${label} mb-2`}>MODEL POOL · TAP TO LEAVE ONE OUT</p>
        <div className="flex flex-wrap gap-2 rounded-2xl bg-[#D9D7A3]/70 p-3">
          {MODELS.map((m, i) => (
            <button key={m} type="button" onClick={() => onModel(i)} aria-pressed={sel[i]} className={`min-h-10 rounded-xl border-2 px-3 text-[13px] font-semibold transition active:scale-95 ${sel[i] ? "border-[#333] bg-[#B8D4F0]" : "border-[#1c2030]/25 bg-white/40 text-[#1c2030]/40 line-through"}`}>
              {m}
            </button>
          ))}
        </div>
        <p className={`${label} mb-2 mt-5`}>ENSEMBLE PROCESSING · TAP TO PIN</p>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FBD9B2] p-3">
          {FUS_LABEL.map((l, j) => {
            const on = activeMethod === j;
            return (
              <button key={l} type="button" onClick={() => onMethod(j)} aria-pressed={pinned && on} className={`relative min-h-11 rounded-xl border-2 px-3 py-2 text-left text-[13px] leading-4 transition active:scale-95 ${j === FUS_LABEL.length - 1 ? "col-span-2 font-bold" : "font-semibold"} ${on ? "border-[#d9771f] bg-[#F0B363] shadow-[0_0_0_3px_rgba(217,119,31,.28)]" : "border-[#333]/60 bg-[#F0B363]/55"}`}>
                {l}
                {on && (
                  <span className={`${F.mono} absolute right-2 top-1.5 flex items-center gap-1 text-[8px] font-bold tracking-wider text-[#8a4a0c]`}>
                    {pinned ? "PINNED" : <i className="pm-live size-1.5 rounded-full bg-[#d9771f]" />}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[13px] leading-5 text-[#1c2030]/70">
          <b>{live} of 5</b> models feed <b>{FUS_LABEL[activeMethod]}</b>, which goes on to the final prediction.
        </p>
      </MStage>

      <MStage n="5" title="Final prediction" note="Fault category, bounding box and confidence score." color={MCOL[5]}>
        <div className="pm-green rounded-2xl border-2 border-[#333] bg-[#8CA571] p-4">
          <p className="text-sm font-semibold">Final detection predictions</p>
          <ul className="mt-3 space-y-2 text-[13px] font-medium">
            {["Fault category", "Bounding box", "Confidence score"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </MStage>

      <MStage n="6" title="Output and evaluation" note="Detected faults are drawn on the flowchart." color={MCOL[6]} last>
        <div className="flex items-center gap-4 rounded-2xl bg-[#F6F5F1] p-3">
          <MiniPanel id="pm-ah-out" fault />
          <div className="space-y-1 text-[12px] leading-5">
            <p className={`${F.mono} font-semibold text-[#E11D1D]`}>missing_label</p>
            <p className={`${F.mono} text-[#E11D1D]`}>conf: 0.86</p>
            <p className="pt-1 text-[13px] text-[#1c2030]/60">Each box carries a fault class and a confidence score.</p>
          </div>
        </div>
      </MStage>
    </div>
  );
}

function Pipeline() {
  const stage = OVERVIEW;
  const [activeMethod, setActiveMethod] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [sel, setSel] = useState([true, true, true, true, true]);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Cycle the highlight through the nine ensemble techniques
  useEffect(() => {
    if (pinned || reduced) return;
    const t = setInterval(() => setActiveMethod((m) => (m + 1) % MCY.length), 1800);
    return () => clearInterval(t);
  }, [pinned, reduced]);

  const pickModel = (i: number) => setSel((m) => {
    const n = m.map((v, j) => (j === i ? !v : v));
    return n.some(Boolean) ? n : m;
  });
  const pickMethod = (j: number) => {
    setPinned((p) => !(p && activeMethod === j));
    setActiveMethod(j);
  };
  const modified = pinned || sel.some((v) => !v);
  const reset = () => {
    setSel([true, true, true, true, true]);
    setPinned(false);
  };
  const btn = (fn: () => void) => ({
    role: "button",
    tabIndex: 0,
    onClick: fn,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        fn();
      }
    },
  });

  const conns = buildConnections(activeMethod, sel);
  const byKey = new Map(conns.map((c) => [c.key, c]));
  POOL_Y.forEach((_, i) => {
    const m = byKey.get(`mesh-${i}-${activeMethod}`);
    if (m && sel[i]) byKey.set(`active-${i}`, m);
  });
  const chip = { fill: "#B8D4F0", stroke: "#333", strokeWidth: 2, rx: 9 };

  return (
    <StageCtx.Provider value={stage}>
      <div className="overflow-hidden rounded-3xl bg-white text-[#1c2030] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)]">
        <style>{PIPE_CSS + MOBILE_CSS}</style>
        <div className="hidden overflow-x-auto lg:block">
          <svg viewBox="30 75 1590 1050" role="img" aria-label="EACF system pipeline: input, preprocessing, inference mode, individual and ensemble inference, final prediction and output" className="pl-svg h-auto w-full min-w-205 p-2">
            <defs>
              <marker id="eacf-ahs" viewBox="0 0 10 10" refX="0" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111" /></marker>
              <marker id="pl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1c2030" /></marker>
              <marker id="pl-arrow-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d9771f" /></marker>
              <linearGradient id="pl-shine-g"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              {DET_Y.map((y, i) => <clipPath key={i} id={`pl-clip-${i}`}><rect x="730" y={y - 16} width="128" height="33" rx="9" /></clipPath>)}
            </defs>

            {/* 0 input */}
            <Rv step={0}><Tx x={165} y={368} s={20} w={700}>Input Flowchart Image</Tx></Rv>
            <Rv step={0} delay={150} kind="pop"><rect x="47" y="385" width="236" height="363" rx="14" fill="#EFEFEF" /><Chart dx={0} dy={0} /></Rv>
            <Rv step={0} delay={350}><Tx x={172} y={785} s={20} w={700}>Digital or handwritten</Tx><Tx x={172} y={809} s={20} w={700}>image</Tx></Rv>
            <Rv step={0} delay={900} kind="fade"><Tx x={228} y={487} s={20}>Missing</Tx><Tx x={228} y={511} s={20}>arrow</Tx></Rv>
            <Rv step={0} delay={1000} kind="fade" extra={{ "data-nudge": true }}>
              <g fill="none" stroke="#E11D1D" strokeWidth="2"><path d="M212 515C206 530 180 534 160 526" /><path d="M168 519 157 525 168 532" /></g>
            </Rv>

            {/* 1 preprocessing */}
            <Rv step={1} delay={250}><Tx x={422} y={106} s={20} w={700}>Preprocessing Stage</Tx></Rv>
            <Rv step={1} delay={350} kind="rise"><rect x="361" y="123" width="132" height="886" rx="10" fill="#C4C4C4" /></Rv>
            {PRE_LABEL.map(([l1, l2, k], i) => {
              const top = 129 + 98 * i;
              return (
                <Rv key={l1} step={1} delay={500 + i * 120} extra={{ "data-card": true }} vars={{ "--i": i }}>
                  <rect className="pl-cardr" x="367" y={top} width="120" height="90" rx="6" fill="#fff" stroke="#4B5563" strokeWidth="1.5" />
                  <circle cx="383" cy={top + 16} r="6.5" fill="#2F6F6F" />
                  <text x="383" y={top + 19} fontSize="8" fontWeight="700" fill="#fff" textAnchor="middle">{i + 1}</text>
                  <g transform={`translate(416 ${top + 20})`} fill="none" stroke="#2F6F6F" strokeWidth={i === 6 ? 3 : 1.6} strokeLinecap="round" strokeLinejoin="round"><path d={PRE_ICON[i]} /></g>
                  <Tx x={428} y={LABEL_Y[i]} s={i < 4 ? 11.5 : i === 4 ? 13 : 9.5} w={700}>{l1}</Tx>
                  {l2 && <Tx x={428} y={LABEL_Y[i] + (k === "b" ? 17 : i === 8 ? 19 : 9)} s={k === "b" ? 11.5 : 7.5} w={k === "b" ? 700 : 400} f={k === "b" ? "#111" : "#666"}>{l2}</Tx>}
                </Rv>
              );
            })}

            {/* 2 inference mode */}
            <Rv step={2} delay={300} kind="pop" extra={{ "data-glow": stage >= 2 }}>
              <path d="M640 512 728 567 640 622 553 567Z" fill="#C99AE8" stroke="#111" strokeWidth="2" />
              <Tx x={640} y={562}>Inference</Tx>
              <Tx x={640} y={581}>mode</Tx>
            </Rv>

            {/* 3 individual inference */}
            <Rv step={3} delay={200}><Tx x={902} y={118} s={20} w={700}>Individual Model Inference</Tx></Rv>
            <Rv step={3} delay={500} kind="left"><rect x="725" y="198" width="138" height="230" rx="9" fill="#C9C9C9" /></Rv>
            {MODELS.map((m, i) => (
              <Rv key={m} step={3} delay={650 + i * 90} kind="left" extra={{ "data-shine": stage >= 3 }} vars={{ "--i": i }}>
                <rect x="730" y={DET_Y[i] - 16} width="128" height="33" {...chip} />
                <g clipPath={`url(#pl-clip-${i})`}><rect className="pl-shine" x="730" y={DET_Y[i] - 16} width="46" height="33" fill="url(#pl-shine-g)" /></g>
                <Tx x={794} y={DET_Y[i] + 6}>{m}</Tx>
              </Rv>
            ))}
            {DET_Y.map((y, i) => (
              <Rv key={y} step={3} delay={1300 + i * 90} kind="fade"><Tx x={929} y={y - 8} s={15} w={400}>Detections</Tx></Rv>
            ))}
            <Rv step={3} delay={1800} kind="pop" extra={{ "data-breathe-blue": stage >= 3 }}>
              <rect x="1000" y="155" width="129" height="315" rx="7" fill="#B8D4F0" stroke="#111" strokeWidth="2" />
              <Tx x={1063} y={298}>Individual</Tx>
              <Tx x={1063} y={317}>Model</Tx>
              <Tx x={1063} y={336}>Predictions</Tx>
            </Rv>

            {/* 4 ensemble inference */}
            <Rv step={4} delay={200}><Tx x={918} y={615} s={20} w={700}>Ensemble-based Inference</Tx></Rv>
            <Rv step={4} delay={450} kind="left"><rect x="725" y="664" width="138" height="277" rx="9" fill="#D9D7A3" /></Rv>
            <Rv step={4} delay={550} kind="fade"><Tx x={795} y={691}>Model Pool</Tx></Rv>
            {MODELS.map((m, i) => (
              <Rv key={m} step={4} delay={600 + i * 90} kind="left" extra={{ "data-pool": true, "data-sel": sel[i], "aria-pressed": sel[i], "aria-label": `${m}: ${sel[i] ? "in" : "out of"} the ensemble`, ...btn(() => pickModel(i)) }}>
                <rect x="730" y={POOL_Y[i] - 16} width="128" height="33" {...chip} />
                <Tx x={794} y={POOL_Y[i] + 6}>{m}</Tx>
              </Rv>
            ))}
            <Rv step={4} delay={900}><Tx x={797} y={977} s={20} w={700}>Selected Model</Tx><Tx x={797} y={1001} s={20} w={700}>combination</Tx></Rv>
            <Rv step={4} delay={1300} kind="left"><rect x="916" y="626" width="212" height="451" rx="9" fill="#FBD9B2" /></Rv>
            <Rv step={4} delay={1400} kind="fade"><Tx x={1022} y={653}>Ensemble Processing</Tx></Rv>
            {FUS.map(([l1, l2], j) => {
              const cy = MCY[j];
              return (
                <Rv key={l1} step={4} delay={1500 + j * 110} kind="left" extra={{ "data-method": true, "data-active": stage >= 4 && activeMethod === j, "aria-pressed": pinned && activeMethod === j, "aria-label": `Pin ${l1}${l2 ? " " + l2 : ""}`, ...btn(() => pickMethod(j)) }}>
                  <rect x="921" y={FUS_Y[j]} width="202" height={FUS_H[j]} rx="7" fill="#F0B363" stroke="#333" strokeWidth="2" />
                  {l2 ? (
                    <><Tx x={1022} y={cy - 4} s={15}>{l1}</Tx><Tx x={1022} y={cy + 15} s={15}>{l2}</Tx></>
                  ) : (
                    <Tx x={1022} y={cy + 5} s={15} w={l1 === "EACF" ? 700 : 500}>{l1}</Tx>
                  )}
                </Rv>
              );
            })}
            <Rv step={4} delay={2300}><Tx x={1024} y={1108} s={20} w={700}>Ensemble Processing</Tx></Rv>

            {/* 5 final prediction */}
            <Rv step={5} delay={300}><Tx x={1237} y={254} s={20} w={700}>Final Prediction</Tx><Tx x={1237} y={278} s={20} w={700}>Preparation</Tx></Rv>
            <Rv step={5} delay={500} kind="rise" extra={{ "data-breathe": stage >= 5 }}><rect x="1164" y="357" width="149" height="418" rx="7" fill="#8CA571" stroke="#333" strokeWidth="2" /></Rv>
            <Rv step={5} delay={800} kind="fade"><Tx x={1238} y={509}>Final Detection</Tx><Tx x={1238} y={528}>Predictions</Tx></Rv>
            <Rv step={5} delay={1000} kind="fade">{["-Fault", "category", "-Bounding box", "-Confidence", "score"].map((l, i) => <Tx key={l} x={1182} y={557 + 19 * i} a="start">{l}</Tx>)}</Rv>

            {/* 6 output */}
            <Rv step={6} delay={250}><Tx x={1471} y={353} s={20} w={700}>Output and</Tx><Tx x={1471} y={377} s={20} w={700}>Evaluation</Tx></Rv>
            <Rv step={6} delay={400} kind="pop"><rect x="1365" y="397" width="236" height="362" rx="14" fill="#EFEFEF" /><Chart dx={1318} dy={12} /></Rv>
            <Rv step={6} delay={1200} kind="pop" extra={{ "data-blink": stage >= 6 }}><rect x="1455" y="512" width="15" height="34" fill="#fff" fillOpacity="0.9" stroke="#E11D1D" strokeWidth="1.5" /></Rv>
            <Rv step={6} delay={1400} kind="fade"><text x="1474" y="518" fontSize="8" fontWeight="600" fill="#E11D1D">missing_label</text><text x="1474" y="527" fontSize="8" fill="#E11D1D">conf: 0.86</text></Rv>

            {/* connectors */}
            <g pointerEvents="none">
              {conns.map((c) => {
                const on = stage >= c.step;
                const past = on && stage !== OVERVIEW && stage > c.step;
                return (
                  <g key={c.key} className="conn" data-past={past} data-variant={c.mesh ? "mesh" : "main"} data-state={c.muted ? "muted" : c.active ? "active" : undefined}>
                    <path className="dash" data-on={on} d={c.d} style={c.morph ? ({ d: `path("${c.d}")` } as CSSProperties) : undefined} markerEnd={c.arrow ? (c.active ? "url(#pl-arrow-a)" : "url(#pl-arrow)") : undefined} />
                  </g>
                );
              })}
              {[...POOL_Y.map((y, i) => ({ id: `p${i}`, x: 861, y, hot: sel[i], i })), ...MCY.map((y, i) => ({ id: `m${i}`, x: 918, y, hot: i === activeMethod, i }))].map((p) => (
                <circle key={p.id} className="port" data-on={stage >= 4} data-past={stage >= 4 && stage !== OVERVIEW && stage > 4} data-hot={p.hot} cx={p.x} cy={p.y} r={3.2} style={{ transitionDelay: stage >= 4 ? `${1500 + p.i * 110}ms` : "0ms" }} />
              ))}
              {!reduced && PACKETS.map((p) => {
                const c = byKey.get(p.key);
                if (!c || stage < c.step) return null;
                const begin = `${(c.delay + 1100) / 1000 + p.off}s`;
                const dur = `${p.dur}s`;
                return (
                  <circle key={p.key} className="packet" r={p.tone === "orange" ? 3.5 : 4.5} fill={PK_COLOR[p.tone]} color={PK_COLOR[p.tone]} opacity="0">
                    <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={c.d} calcMode="spline" keyTimes="0;1" keySplines=".45 0 .55 1" />
                    <animate attributeName="opacity" dur={dur} begin={begin} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.12;.88;1" />
                  </circle>
                );
              })}
            </g>
          </svg>
        </div>
        <div className="lg:hidden">
          <MobilePipeline sel={sel} activeMethod={activeMethod} pinned={pinned} onModel={pickModel} onMethod={pickMethod} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#1c2030]/10 px-5 py-3">
          <p className={`${F.mono} text-[11px] tracking-wider text-[#1c2030]/50`}>
            <span className="lg:hidden">Tap</span>
            <span className="hidden lg:inline">Click</span> a model to leave it out of the ensemble. <span className="lg:hidden">Tap</span>
            <span className="hidden lg:inline">Click</span> a technique to pin it.
          </p>
          <button type="button" onClick={reset} disabled={!modified} className={`${F.mono} rounded-full border border-[#1c2030]/25 px-4 py-1.5 text-[11px] font-semibold tracking-wider transition enabled:hover:bg-[#1c2030] enabled:hover:text-white disabled:opacity-30`}>
            Reset
          </button>
        </div>
      </div>
    </StageCtx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Windows app demo (simulated, mirrors the real "Visual Inference     */
/* Studio": workflow canvas, input studio and result workspace)        */
/* ------------------------------------------------------------------ */
type ClassKey = "dead_end" | "missing_arrow" | "missing_label";
type Det = { c: ClassKey; p: number };
type Res = { key: string; title: string; time: number; dets: Det[]; models: string[]; isEnsemble: boolean };

const APP_MODELS = ["YOLOv8", "YOLO26", "RT-DETR-L", "RT-DETRv2", "Faster R-CNN"];
const APP_CLASSES: Record<ClassKey, { name: string; color: string; box: [number, number, number, number] }> = {
  dead_end: { name: "Dead End", color: "#9B1FB4", box: [391, 310, 665, 517] },
  missing_arrow: { name: "Missing Arrow", color: "#E11D1D", box: [498, 640, 558, 704] },
  missing_label: { name: "Missing Label", color: "#0E8F83", box: [430, 704, 626, 758] },
};
// Illustrative per-model output for the sample image
const APP_RUNS: Record<string, { t: number; d: Det[] }> = {
  YOLOv8: { t: 2.1, d: [{ c: "dead_end", p: 0.71 }] },
  YOLO26: { t: 3.4, d: [{ c: "dead_end", p: 0.83 }] },
  "RT-DETR-L": { t: 4.2, d: [{ c: "dead_end", p: 0.64 }, { c: "missing_label", p: 0.33 }] },
  "RT-DETRv2": { t: 5.0, d: [{ c: "dead_end", p: 0.58 }, { c: "missing_arrow", p: 0.34 }] },
  "Faster R-CNN": { t: 6.1, d: [{ c: "dead_end", p: 0.77 }, { c: "missing_arrow", p: 0.41 }, { c: "missing_label", p: 0.36 }] },
};
const SAMPLE = { name: "sf_dead_end_dig_v_0104.png", dim: "1024 × 1024 px" };

function fuse(per: Res[], tech: string): Res {
  const need = Math.min(2, per.length);
  const acc = new Map<ClassKey, number[]>();
  per.forEach((r) => r.dets.forEach((d) => acc.set(d.c, [...(acc.get(d.c) || []), d.p])));
  const dets: Det[] = [];
  acc.forEach((ps, c) => {
    if (ps.length >= need) dets.push({ c, p: ps.reduce((a, b) => a + b, 0) / ps.length });
  });
  dets.sort((a, b) => b.p - a.p);
  return { key: "ens", title: tech, time: per.reduce((a, r) => a + r.time, 0), dets, models: per.map((r) => r.title), isEnsemble: true };
}

const APP_CSS = `
.ap-spin{animation:ap-spin 1s linear infinite;transform-origin:center}
@keyframes ap-spin{to{transform:rotate(360deg)}}
.ap-flow{stroke-dasharray:6 6;animation:ap-march .5s linear infinite}
@keyframes ap-march{to{stroke-dashoffset:-12}}
.ap-in{animation:ap-in .45s cubic-bezier(.2,.8,.2,1) both}
@keyframes ap-in{from{opacity:0;transform:translateY(8px) scale(.97)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ap-spin,.ap-flow,.ap-in{animation:none!important}}
`;

/* The sample flowchart, optionally with detection boxes (box coordinates are in 1024 × 1024 image space) */
function SampleChart({ dets = [], active = null }: { dets?: Det[]; active?: ClassKey | null }) {
  const id = "ap" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="300 40 456 840" role="img" aria-label="Flowchart: input a list of numbers, find the maximum and minimum, output the range" className="h-full w-full">
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#111" /></marker>
      </defs>
      <rect x="300" y="40" width="456" height="840" fill="#fff" />
      <g fill="none" stroke="#111" strokeWidth="2.5">
        <rect x="473" y="105" width="110" height="50" rx="25" />
        <polygon points="438,220 638,220 618,270 418,270" />
        <rect x="428" y="342" width="200" height="56" />
        <rect x="428" y="442" width="200" height="56" />
        <rect x="393" y="582" width="270" height="56" />
        <polygon points="453,705 623,705 603,755 433,755" />
        <rect x="478" y="816" width="100" height="48" rx="24" />
        {["M528 155V218", "M528 270V340", "M528 398V440", "M528 498V580", "M528 638V703", "M528 755V814"].map((d) => (
          <path key={d} d={d} markerEnd={`url(#${id})`} />
        ))}
      </g>
      <g fill="#111" fontSize="18" textAnchor="middle" fontFamily="ui-sans-serif, system-ui">
        <text x="528" y="136">Start</text>
        <text x="528" y="251">Input list of numbers</text>
        <text x="528" y="376">Find maximum value</text>
        <text x="528" y="476">Find minimum value</text>
        <text x="528" y="616">range ← maximum - minimum</text>
        <text x="528" y="736">Output range</text>
        <text x="528" y="846">Stop</text>
      </g>
      {dets.map((d) => {
        const k = APP_CLASSES[d.c];
        const [x1, y1, x2, y2] = k.box;
        const on = active === d.c;
        const label = `${k.name} ${d.p.toFixed(2)}`;
        return (
          <g key={d.c}>
            <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill={k.color} fillOpacity={on ? 0.14 : 0} stroke={k.color} strokeWidth={on ? 5 : 3} />
            <rect x={x1} y={y1 - 26} width={label.length * 10 + 14} height="26" fill={k.color} />
            <text x={x1 + 7} y={y1 - 8} fontSize="17" fontWeight="600" fill="#fff">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* One workflow block, styled like the desktop app's cards */
function Blk({ kind, title, sub, spin = false, onClose, onView, className = "", style, children }: {
  kind: "model" | "image" | "ens" | "res"; title: string; sub?: string; spin?: boolean; onClose?: () => void; onView?: () => void; className?: string; style?: CSSProperties; children?: React.ReactNode;
}) {
  const head = { model: ["MODEL", "bg-[#2F7FEA]"], image: ["IMAGE", "bg-[#14B8A6]"], ens: ["ENSEMBLE", "bg-[#8B5CF6]"], res: ["RESULT", "bg-[#10B981]"] }[kind];
  return (
    <div style={style} onDoubleClick={onView} className={`ap-in flex flex-col overflow-hidden bg-white text-[#0f1a33] shadow-[4px_4px_0_rgba(15,26,51,0.14)] ${className}`}>
      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[9.5px] font-bold tracking-wide text-white ${head[1]}`}>
        <span>{head[0]}</span>
        <span aria-hidden="true">•</span>
        <span>WORKFLOW BLOCK</span>
        {onView && (
          <button type="button" onClick={onView} className="ml-0.5 hover:underline">VIEW ↗</button>
        )}
        <span className="flex-1" />
        {kind === "model" && (
          <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={spin ? "ap-spin" : ""} aria-hidden="true"><path d={PRE_ICON[0]} /></svg>
        )}
        {onClose && (
          <button type="button" onClick={onClose} aria-label={`Remove ${title}`} className="px-0.5 text-[11px] leading-none hover:text-white/70">✕</button>
        )}
      </div>
      <div className="flex-1 px-3 py-2">
        <p className="truncate text-[14px] font-bold leading-6">{title}</p>
        {sub && <p className="mt-1 text-[10.5px] leading-4 text-[#0f1a33]/55">{sub}</p>}
        {children}
      </div>
    </div>
  );
}

/* The separate "result workspace" window */
function ResultWindow({ title, badge, dets, summary, image = false, onClose }: { title: string; badge: string; dets: Det[]; summary: string; image?: boolean; onClose: () => void }) {
  const [act, setAct] = useState<ClassKey | null>(null);
  const [toast, setToast] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const save = (what: string) => setToast(`${what} saved (demo only, nothing is written to disk).`);
  const gray = "border border-[#a9afbd] bg-[#E1E1E1] px-4 py-1.5 text-[12px] font-medium text-black transition hover:bg-[#d3d3d3]";

  return (
    <div className="fixed inset-0 z-70 grid place-items-center bg-[#0F1A33]/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={`${title} result workspace`} className="flex max-h-full w-full max-w-275 flex-col overflow-hidden rounded-lg bg-[#F5F7FB] text-[#0f1a33] shadow-2xl">
        <div className="flex items-center justify-between bg-[#FBF1EF] pl-3 text-[12px]">
          <span className="truncate py-2">{title} — {image ? "image viewer" : "result workspace"}</span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close result window" className="w-12 self-stretch text-[13px] transition hover:bg-[#E81123] hover:text-white">✕</button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F1A33] px-5 py-4 text-white sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-2xl font-bold">{title}</h3>
            <span className={`${F.mono} rounded bg-[#14403F] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#6EE7C8]`}>{badge}</span>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => save("PDF")} className={gray}>Save PDF</button>
            <button type="button" onClick={() => save("PNG")} className={gray}>Save PNG</button>
          </div>
        </div>
        <div className="grid flex-1 gap-4 overflow-auto p-4 lg:grid-cols-[1.25fr_1fr]">
          <section className="border border-[#dfe4ee] bg-white p-5">
            <h4 className="text-[13px] font-bold tracking-wide">{image ? "INPUT IMAGE" : "ANNOTATED OUTPUT"}</h4>
            <div className="mx-auto mt-3 h-[min(58vh,560px)] w-full max-w-105"><SampleChart dets={dets} active={act} /></div>
          </section>
          <section className="border border-[#dfe4ee] bg-white p-5">
            <h4 className="text-[16px] font-bold tracking-wide">{image ? "IMAGE DETAILS" : "FAULT BREAKDOWN"}</h4>
            <p className="mt-1 text-[12.5px] text-[#5b6a8c]">{image ? "File information" : "Detection confidence and location"}</p>
            <div className="mt-4 space-y-2">
              {image ? (
                <div className="border border-[#dfe8f7] bg-[#F3F6FD] px-4 py-3 text-[13px] leading-6">
                  <p className="font-bold">{SAMPLE.name}</p>
                  <p className="text-[#5b6a8c]">PNG • {SAMPLE.dim}</p>
                </div>
              ) : dets.length === 0 ? (
                <p className="border border-[#dfe8f7] bg-[#F3F6FD] px-4 py-3 text-[13px] text-[#5b6a8c]">No fault found above 30% confidence.</p>
              ) : (
                dets.map((d, i) => {
                  const k = APP_CLASSES[d.c];
                  return (
                    <button key={d.c} type="button" onClick={() => setAct((a) => (a === d.c ? null : d.c))} onMouseEnter={() => setAct(d.c)} onMouseLeave={() => setAct(null)} aria-pressed={act === d.c} className={`flex w-full items-center gap-3 border px-3 py-2.5 text-left transition ${act === d.c ? "border-[#5B5BF0] bg-[#EEF0FF]" : "border-[#dfe8f7] bg-[#F3F6FD]"}`}>
                      <span className="grid size-9 shrink-0 place-items-center bg-[#5B5BF0] text-[12px] font-bold text-white">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="block text-[14px] font-bold">{k.name}</span>
                        <span className="block text-[12px] text-[#5b6a8c]">Confidence {(d.p * 100).toFixed(1)}% • Box {k.box[0]}, {k.box[1]} → {k.box[2]}, {k.box[3]}</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
            <div className="mt-5 border-t border-[#e6eaf3] pt-4">
              <h4 className="text-[13px] font-bold tracking-wide">WORKFLOW SUMMARY</h4>
              <pre className={`${F.mono} mt-2 overflow-x-auto whitespace-pre text-[11.5px] leading-5 text-[#0b2a6b]`}>{summary}</pre>
            </div>
            {toast && <p role="status" className="mt-3 border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-2 text-[12px] text-[#0b6b4c]">{toast}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}

function AppDemo() {
  const [models, setModels] = useState<string[]>(["YOLOv8", "YOLO26"]);
  const [ens, setEns] = useState(true);
  const [tech, setTech] = useState(FUS_LABEL[1]);
  const [hasImg, setHasImg] = useState(true);
  const [pre, setPre] = useState(false);
  const [mode, setMode] = useState("handwritten");
  const [steps, setSteps] = useState({ pad: true, persp: true, den: true });
  const [paper, setPaper] = useState(215);
  const [ink, setInk] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [status, setStatus] = useState<"idle" | "running" | "done">("idle");
  const [msg, setMsg] = useState("Ready. Add blocks, then run the connected workflow.");
  const [results, setResults] = useState<Record<string, Res>>({});
  const [view, setView] = useState<string | null>(null);
  const [cw, setCw] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const vp = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = vp.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCw(e.contentRect.width));
    ro.observe(el);
    setCw(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const invalidate = (m: string) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setResults({});
    setStatus("idle");
    setMsg(m);
  };
  const addModel = (m: string) => {
    if (models.includes(m)) return setMsg(`${m} is already on the canvas.`);
    setModels([...models, m]);
    invalidate(`${m} block added and connected to the image.`);
  };
  const removeModel = (m: string) => {
    setModels(models.filter((x) => x !== m));
    invalidate(`${m} block removed.`);
  };
  const reset = () => {
    setModels(["YOLOv8", "YOLO26"]);
    setEns(true);
    setTech(FUS_LABEL[1]);
    setHasImg(true);
    setPre(false);
    setZoom(1);
    invalidate("Workflow reset.");
  };

  const run = () => {
    if (status === "running") return;
    if (!hasImg) return setMsg("Add an image first.");
    if (!models.length) return setMsg("Add at least one model block.");
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setResults({});
    setStatus("running");
    setMsg("Running connected workflow…");
    const per: Res[] = models.map((m) => ({ key: m, title: m, time: APP_RUNS[m].t, dets: APP_RUNS[m].d.filter((d) => d.p >= 0.3), models: [m], isEnsemble: false }));
    per.forEach((r, i) => timers.current.push(setTimeout(() => setResults((x) => ({ ...x, [r.key]: r })), 900 * (i + 1))));
    let end = 900 * per.length;
    if (ens) {
      end += 900;
      const e = fuse(per, tech);
      timers.current.push(setTimeout(() => setResults((x) => ({ ...x, ens: e })), end));
    }
    timers.current.push(setTimeout(() => {
      setStatus("done");
      setMsg("Output ready. Double-click its independent result card for full view.");
    }, end + 300));
  };

  /* layout */
  const canvasMode = cw >= 560;
  const BW = 172, BH = 132, GAP = 24, CWID = 800;
  const slots = [...models, ...(ens ? ["ens"] : [])];
  const cols = ens ? 4 : 3;
  const H = Math.max(380, Math.max(models.length, slots.length, 1) * (BH + GAP) - GAP + 48);
  const s = Math.min(1, Math.max(cw - 8, 1) / CWID) * zoom;
  const colX = (i: number) => (i * (CWID - BW)) / (cols - 1);
  const colY = (k: number, n: number) => (H - (n * (BH + GAP) - GAP)) / 2 + k * (BH + GAP);
  const imgY = colY(0, 1);
  const lines: [number, number, number, number][] = [];
  if (hasImg) models.forEach((_, k) => lines.push([colX(0) + BW, imgY + BH / 2, colX(1), colY(k, models.length) + BH / 2]));
  if (ens) models.forEach((_, k) => lines.push([colX(1) + BW, colY(k, models.length) + BH / 2, colX(2), imgY + BH / 2]));

  const preText = pre
    ? `${mode} (${[steps.pad && "white padding", steps.persp && "perspective correction", steps.den && "denoise"].filter(Boolean).join(", ") || "none"})`
    : "none (none)";
  const summaryFor = (r: Res) => {
    const L = [`Output: ${r.title}`, "=".repeat(40), `Preprocessing: ${preText}`, ""];
    if (r.isEnsemble) {
      r.models.forEach((m) => {
        const x = results[m];
        if (x) L.push(`${m}: ${x.dets.length} detection(s) | ${x.time.toFixed(1)}s`);
      });
      L.push(`Ensemble (${r.title}): ${r.dets.length} detection(s)`);
    } else L.push(`${r.title}: ${r.dets.length} detection(s) | ${r.time.toFixed(1)}s`);
    L.push("", `Result: ${r.dets.length} fault(s) at ≥30% confidence`);
    r.dets.forEach((d) => L.push(`• ${APP_CLASSES[d.c].name}: ${(d.p * 100).toFixed(1)}%`));
    return L.join("\n");
  };

  /* blocks */
  const imageBlock = (cls = "", style?: CSSProperties) => (
    <Blk kind="image" title={SAMPLE.name} className={cls} style={style} onView={() => setView("img")} onClose={() => { setHasImg(false); invalidate("Image removed."); }}>
      {pre && (
        <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-[#0E8F83]">
          <span className="truncate">+ {mode} preprocessing</span>
          <button type="button" aria-label="Remove preprocessor" onClick={() => { setPre(false); invalidate("Preprocessor removed."); }} className="shrink-0 text-[#0f1a33]/50 hover:text-[#0f1a33]">✕</button>
        </p>
      )}
      <div className="mt-1.5 h-12"><SampleChart /></div>
    </Blk>
  );
  const modelBlock = (m: string, cls = "", style?: CSSProperties) => {
    const r = results[m];
    return (
      <Blk key={m} kind="model" title={m} spin={status === "running" && !r} className={cls} style={style} onClose={() => removeModel(m)}
        sub={r ? undefined : "Runs detector on branch image"}>
        {r && <p className="mt-1 text-[10.5px] font-semibold leading-4 text-[#0b8f66]">✓ {r.dets.length} detection(s) · {r.time.toFixed(1)}s</p>}
      </Blk>
    );
  };
  const ensBlock = (cls = "", style?: CSSProperties) => (
    <Blk kind="ens" title={tech} className={cls} style={style} sub="Fuses connected model outputs" onClose={() => { setEns(false); invalidate("Ensemble block removed."); }}>
      {results.ens && <p className="mt-1 text-[10.5px] font-semibold leading-4 text-[#0b8f66]">✓ {results.ens.dets.length} detection(s)</p>}
    </Blk>
  );
  const resBlock = (key: string, cls = "", style?: CSSProperties) => {
    const r = results[key];
    return (
      <Blk key={key} kind="res" title={r.title} className={cls} style={style} onView={() => setView(key)}>
        <div className="mt-1 h-14"><SampleChart dets={r.dets} /></div>
      </Blk>
    );
  };

  const viewRes = view && view !== "img" ? results[view] : null;
  const label = `${F.mono} text-[11px] font-bold tracking-wider`;
  const field = "w-full border border-[#8e96a8] bg-[#E6E9EF] px-2 py-1.5 text-[12px]";

  return (
    <div className="space-y-4">
      <style>{APP_CSS}</style>
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#F5F7FB] text-[#0f1a33] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
        {/* window chrome */}
        <div className="flex items-center justify-between bg-[#FBF1EF] pl-3 text-[12px]">
          <span className="flex items-center gap-2 py-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0f1a33" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 4C12 4 6 9 5 20c8 0 13-5 15-16zM5 20l8-8" /></svg>
            Flowchart Fault Detector
          </span>
          <span aria-hidden="true" className="flex self-stretch text-[13px] text-[#0f1a33]">
            <i className="grid w-10 place-items-center not-italic">–</i>
            <i className="grid w-10 place-items-center not-italic">☐</i>
            <i className="grid w-10 place-items-center not-italic">✕</i>
          </span>
        </div>
        {/* app header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0F1A33] px-5 py-4 text-white sm:px-6">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <h3 className="flex items-center gap-3 text-xl font-bold sm:text-2xl">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l10 10-10 10L2 12z" /><path d="M12 8l4 4-4 4-4-4z" /></svg>
              Flowchart Fault Detector
            </h3>
            <span className="text-[11px] font-semibold tracking-wider text-white/70">VISUAL INFERENCE STUDIO</span>
          </div>
          <span className={`${F.mono} rounded bg-[#14403F] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#6EE7C8]`}>● 5/5 MODELS READY</span>
        </div>

        <div className="grid xl:grid-cols-[200px_minmax(0,1fr)_285px]">
          {/* palette */}
          <aside className="grid gap-5 border-b border-[#dfe4ee] p-4 sm:grid-cols-3 xl:block xl:space-y-5 xl:border-b-0 xl:border-r">
            <div className="sm:col-span-3 xl:col-span-1">
              <p className="text-[14px] font-bold tracking-wide">BUILD A WORKFLOW</p>
              <p className="mt-1 text-[11.5px] text-[#5b6a8c]">Add blocks to the canvas</p>
            </div>
            <div>
              <p className="mb-2 text-[12.5px] font-bold">MODELS</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
                {APP_MODELS.map((m) => (
                  <button key={m} type="button" onClick={() => addModel(m)} className={`border border-[#d3d9e6] bg-white px-3 py-2 text-left text-[12.5px] transition hover:bg-[#EEF2FC] active:scale-[.98] ${models.includes(m) ? "text-[#0f1a33]/45" : ""}`}>
                    {models.includes(m) ? "✓ " : "+ "}{m}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[12.5px] font-bold">ENSEMBLE</p>
              <select aria-label="Ensemble technique" value={tech} onChange={(e) => { setTech(e.target.value); if (ens) invalidate(`Ensemble set to ${e.target.value}.`); }} className={field}>
                {FUS_LABEL.map((t) => <option key={t}>{t}</option>)}
              </select>
              <button type="button" onClick={() => { setEns(true); invalidate(`Ensemble block added: ${tech}.`); }} disabled={ens} className="mt-2 w-full border border-[#d3d9e6] bg-white px-3 py-2 text-left text-[12.5px] transition hover:bg-[#EEF2FC] disabled:text-[#0f1a33]/45">
                {ens ? "✓ " : "+ "}Add ensemble
              </button>
            </div>
            <div>
              <p className="mb-2 text-[12.5px] font-bold">PREPROCESSING</p>
              <select aria-label="Image type" value={mode} onChange={(e) => setMode(e.target.value)} className={field}>
                <option>handwritten</option>
                <option>digital</option>
              </select>
              <div className="mt-2 space-y-1">
                {([["pad", "White padding"], ["persp", "Perspective correction"], ["den", "Denoise"]] as const).map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={steps[k]} onClick={() => setSteps({ ...steps, [k]: !steps[k] })} className={`flex w-full items-center gap-2 text-left text-[12px] font-semibold ${steps[k] ? "text-[#0b8f66]" : "text-[#0f1a33]/40"}`}>
                    <span aria-hidden="true" className="w-3">{steps[k] ? "✓" : "○"}</span>{l}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-2 text-[11.5px] text-[#5b6a8c]">
                <label className="flex items-center justify-between gap-2">Paper white
                  <input type="number" min={0} max={255} value={paper} onChange={(e) => setPaper(Number(e.target.value))} className="w-16 border border-[#8e96a8] bg-white px-2 py-1 text-[12px] text-[#0f1a33]" />
                </label>
                <label className="flex items-center justify-between gap-2">Ink thickness
                  <input type="number" min={0} max={9} value={ink} onChange={(e) => setInk(Number(e.target.value))} className="w-16 border border-[#8e96a8] bg-white px-2 py-1 text-[12px] text-[#0f1a33]" />
                </label>
              </div>
              <button type="button" onClick={() => { setPre(true); invalidate(`Preprocessor added: ${mode}, paper white ${paper}, ink ${ink}.`); }} disabled={pre} className="mt-3 w-full border border-[#d3d9e6] bg-white px-3 py-2 text-left text-[12.5px] transition hover:bg-[#EEF2FC] disabled:text-[#0f1a33]/45">
                {pre ? "✓ " : "+ "}Add preprocessor
              </button>
            </div>
          </aside>

          {/* workspace */}
          <section className="min-w-0 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[14px] font-bold tracking-wide">WORKSPACE</p>
              <div className="flex items-center gap-1 text-[12px]">
                <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(1)))} className="grid size-7 place-items-center bg-[#E3E9FB] font-bold transition hover:bg-[#d3dcf6]">+</button>
                <span className="w-12 text-center font-semibold text-[#5b6a8c]">{Math.round(zoom * 100)}%</span>
                <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))} className="grid size-7 place-items-center bg-[#E3E9FB] font-bold transition hover:bg-[#d3dcf6]">−</button>
              </div>
            </div>
            <div ref={vp} className={`relative overflow-auto border border-[#d9deea] bg-white bg-[linear-gradient(#eef1f7_1px,transparent_1px),linear-gradient(90deg,#eef1f7_1px,transparent_1px)] bg-size-[24px_24px] scrollbar-gutter-stable ${canvasMode ? "h-140" : "min-h-55"}`}>
              {cw > 0 && (models.length === 0 && !hasImg && !ens ? (
                <p className="grid h-full min-h-55 place-items-center p-6 text-center text-[13px] text-[#5b6a8c]">The canvas is empty. Add an image and a model to build a workflow.</p>
              ) : canvasMode ? (
                <div style={{ width: CWID * s + 8, height: H * s + 8 }} className="relative">
                  <div className="relative origin-top-left" style={{ width: CWID, height: H, transform: `scale(${s})`, margin: 4 }}>
                    <svg className="pointer-events-none absolute inset-0" width={CWID} height={H} aria-hidden="true">
                      {lines.map(([x1, y1, x2, y2], i) => (
                        <path key={i} d={`M${x1} ${y1}C${x1 + 36} ${y1} ${x2 - 36} ${y2} ${x2} ${y2}`} fill="none" stroke="#8E92F5" strokeWidth="2.5" className={status === "running" ? "ap-flow" : ""} />
                      ))}
                    </svg>
                    {hasImg && imageBlock("absolute", { left: colX(0), top: imgY, width: BW, height: BH })}
                    {models.map((m, k) => modelBlock(m, "absolute", { left: colX(1), top: colY(k, models.length), width: BW, height: BH }))}
                    {ens && ensBlock("absolute", { left: colX(2), top: imgY, width: BW, height: BH })}
                    {slots.map((k, i) => results[k] && resBlock(k, "absolute", { left: colX(cols - 1), top: colY(i, slots.length), width: BW, height: BH }))}
                  </div>
                </div>
              ) : (
                <div className="space-y-0 p-3">
                  {[
                    hasImg && <div key="img">{imageBlock()}</div>,
                    ...models.map((m) => <div key={m}>{modelBlock(m)}</div>),
                    ens && <div key="ens">{ensBlock()}</div>,
                    ...slots.filter((k) => results[k]).map((k) => <div key={"r" + k}>{resBlock(k)}</div>),
                  ]
                    .filter(Boolean)
                    .map((el, i) => (
                      <div key={i}>
                        {i > 0 && <div aria-hidden="true" className="mx-auto h-4 w-0.5 bg-[#8E92F5]" />}
                        {el}
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </section>

          {/* input studio */}
          <aside className="border-t border-[#dfe4ee] p-4 xl:border-l xl:border-t-0">
            <p className="text-[15px] font-bold tracking-wide">INPUT STUDIO</p>
            <p className="mt-1 text-[11.5px] text-[#5b6a8c]">1. Add an image · 2. Connect blocks · 3. Run</p>
            <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); setHasImg(true); invalidate(`Image loaded: ${SAMPLE.name}`); }} className="mt-3 border border-[#B6C4F5] bg-[#E3E9FB] p-3 text-center text-[11.5px] font-bold leading-5 text-[#2A3FA6]">
              <p aria-hidden="true">⇩</p>
              <p>DROP AN IMAGE HERE</p>
              <p>PNG · JPG · JPEG · BMP · WEBP</p>
              <button type="button" onClick={() => { setHasImg(true); invalidate(`Image loaded: ${SAMPLE.name}`); }} className="mt-2 border border-[#a9afbd] bg-[#E1E1E1] px-4 py-1.5 text-[12px] font-medium text-black transition hover:bg-[#d3d3d3]">Choose from computer</button>
            </div>
            {hasImg ? (
              <>
                <p className="mt-3 break-all text-[11.5px] leading-4 text-[#5b6a8c]">{SAMPLE.name}<br />{SAMPLE.dim}</p>
                <div className="mt-2 h-57.5 border border-[#dfe4ee] bg-[#E8ECF4] p-3"><div className="mx-auto h-full w-full max-w-37.5 bg-white"><SampleChart /></div></div>
                <button type="button" onClick={() => setView("img")} className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-[#2A3FA6] hover:underline">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>
                  View image details
                </button>
              </>
            ) : (
              <p className="mt-3 border border-dashed border-[#c7cee0] p-6 text-center text-[12px] text-[#5b6a8c]">No image loaded yet.</p>
            )}
            <button type="button" onClick={run} disabled={status === "running"} className="mt-3 flex w-full items-center justify-center gap-2 bg-[#5B5BF0] py-2.5 text-[13px] font-semibold text-white outline-dashed outline-1 outline-offset-2 outline-[#0f1a33]/60 transition hover:bg-[#4a4ae0] active:scale-[.99] disabled:opacity-70">
              {status === "running" ? "Running…" : "▶ Run connected workflow"}
            </button>
            <p role="status" aria-live="polite" className="mt-3 text-[11.5px] leading-4 text-[#5b6a8c]">{msg}</p>
            <button type="button" onClick={reset} className={`${label} mt-4 border border-[#0f1a33]/20 px-3 py-1.5 transition hover:bg-[#0f1a33] hover:text-white`}>RESET DEMO</button>
          </aside>
        </div>
      </div>
      <p className={`${F.mono} text-[11px] leading-5 tracking-wider text-white/45`}>
        Try it: add or remove blocks, press Run, then double-click a result card. Simulated interface; detections are illustrative, not real model output.
      </p>

      {view === "img" && (
        <ResultWindow image title={SAMPLE.name} badge="INPUT IMAGE" dets={[]} summary={`Image: ${SAMPLE.name}\n${"=".repeat(40)}\nSize: ${SAMPLE.dim}\nPreprocessing: ${preText}`} onClose={() => setView(null)} />
      )}
      {viewRes && (
        <ResultWindow title={viewRes.title} badge={viewRes.dets.length ? `${viewRes.dets.length} FAULT${viewRes.dets.length > 1 ? "S" : ""} DETECTED` : "NO FAULT DETECTED"} dets={viewRes.dets} summary={summaryFor(viewRes)} onClose={() => setView(null)} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function EacfPage() {
  const [rule, setRule] = useState(0);
  const [metric, setMetric] = useState<"map" | "ds">("map");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const on = () => {
      const d = document.documentElement;
      setProgress(d.scrollTop / Math.max(d.scrollHeight - d.clientHeight, 1));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const sorted = [...methods].sort((a, b) => b[metric] - a[metric]);
  const R = rules[rule];

  return (
    <article id="top" className={`${serif.variable} ${sans.variable} ${mono.variable} overflow-hidden bg-[#F3EFE6] font-(family-name:--font-eacf-sans) text-[#0B1B20]`}>
      <style>{`
        @keyframes eacf-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
        @keyframes eacf-pop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:scale(1)}}
        @keyframes eacf-breathe{0%,100%{stroke-opacity:1}50%{stroke-opacity:.35}}
        @keyframes eacf-scan{from{transform:translateY(0)}to{transform:translateY(466px)}}
        @keyframes eacf-flow{from{background-position:0 0}to{background-position:24px 0}}
        @keyframes eacf-drift{from{background-position:0 0}to{background-position:44px 44px}}
        .eacf-rise{opacity:0;animation:eacf-rise .8s cubic-bezier(.2,.7,.2,1) forwards}
        .eacf-pop{opacity:0;transform-box:fill-box;transform-origin:center;animation:eacf-pop .5s cubic-bezier(.2,.9,.3,1.3) forwards}
        .eacf-breathe{animation:eacf-breathe 2.8s ease-in-out infinite}
        .eacf-scan{animation:eacf-scan 1.4s linear infinite;filter:drop-shadow(0 0 6px #7EF0E1)}
        .eacf-flow{background:repeating-linear-gradient(90deg,#F5A524 0 6px,transparent 6px 12px);background-size:24px 1px;animation:eacf-flow .6s linear infinite}
        @media (max-width:1023px){.eacf-flow{background:repeating-linear-gradient(180deg,#F5A524 0 6px,transparent 6px 12px)}}
        .eacf-grid{animation:eacf-drift 6s linear infinite}
        @media (prefers-reduced-motion:reduce){.eacf-rise,.eacf-pop{animation:none;opacity:1}.eacf-breathe,.eacf-scan,.eacf-flow,.eacf-grid{animation:none}}
      `}</style>

      {/* scroll progress */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent">
        <div className="h-full origin-left bg-[#F5A524]" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {/* ============================ HERO ============================ */}
      <section className="eacf-grid relative bg-[#07161B] text-white bg-[linear-gradient(rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.045)_1px,transparent_1px)] bg-size-[44px_44px]">
        <div className="pointer-events-none absolute -right-24 top-10 h-96 w-96 animate-pulse rounded-full bg-[#2DD4BF]/15 blur-[110px]" style={{ animationDuration: "5s" }} />
        <div className={`${wrap} relative grid items-center gap-12 pb-24 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pb-32`}>
          <div>
            <Link href="/projects" className="text-sm text-white/55 transition hover:text-[#7EF0E1]">← All projects</Link>
            <p className={`${F.mono} eacf-rise mt-14 text-xs font-semibold tracking-[0.14em] text-[#7EF0E1]`}>Computer vision · Ensemble learning</p>
            <h1 className={`${F.serif} mt-5 text-6xl leading-[0.98] sm:text-8xl`}>
              <span className="eacf-rise block" style={{ animationDelay: ".1s" }}>Find the flaw</span>
              <span className="eacf-rise block text-[#F5A524]" style={{ animationDelay: ".3s" }}><em>before</em> the code.</span>
            </h1>
            <p className="eacf-rise mt-7 max-w-xl text-lg leading-8 text-white/75" style={{ animationDelay: ".55s" }}>
              EACF (Expert-Anchored Consensus Fusion) combines five object detectors to localize six kinds of faults in algorithm flowcharts, including photographed, hand-drawn ones.
            </p>
            <div className="eacf-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: ".7s" }}>
              <a href="#results" className="rounded-full bg-[#F5A524] px-6 py-3 text-sm font-bold text-[#07161B] transition hover:bg-[#FFC766]">See the results</a>
              <a href="#pipeline" className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold transition hover:border-[#7EF0E1] hover:text-[#7EF0E1]">See the pipeline</a>
              <a href="#app" className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold transition hover:border-[#7EF0E1] hover:text-[#7EF0E1]">Try the app demo</a>
            </div>
            <dl className="eacf-rise mt-12 grid gap-x-8 gap-y-5 border-t border-white/15 pt-7 sm:grid-cols-2" style={{ animationDelay: ".85s" }}>
              {META.map((m) => (
                <div key={m.l}>
                  <dt className={`${F.mono} text-[11px] font-semibold tracking-wider text-[#7EF0E1]`}>{m.l}</dt>
                  <dd className="mt-1 text-sm text-white/90">{m.v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-auto w-full max-w-105 rounded-3xl border border-white/10 bg-white/3 p-5 backdrop-blur">
            <FlowSvg scan />
            <p className={`${F.mono} mt-2 text-center text-[10px] tracking-wider text-white/40`}>Illustration of detector output</p>
          </div>
        </div>
      </section>

      {/* ============================ STATS ============================ */}
      <section className="relative z-10 -mt-12">
        <div className={`${wrap} grid gap-px overflow-hidden rounded-3xl bg-black/10 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.5)] sm:grid-cols-2 lg:grid-cols-4`}>
          {stats.map((s) => (
            <div key={s.l} className="bg-white p-7">
              <p className={`${F.serif} text-5xl text-[#0E8F83]`}><CountUp value={s.v} /></p>
              <p className="mt-3 text-sm font-bold">{s.l}</p>
              <p className="mt-1 text-[13px] leading-5 text-[#5B6F73]">{s.n}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ========================= 01 PROBLEM ========================= */}
      <section className="py-24">
        <div className={`${wrap} space-y-14`}>
          <Reveal className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <Eyebrow n="01">The problem</Eyebrow>
              <H2>A flowchart can look finished and still be wrong.</H2>
            </div>
            <p className="self-end text-lg leading-8 text-[#40565B]">
              Reviewing flowcharts is done by hand, and it gets harder when the diagram is a photo of a hand-drawn page. The thesis treats it as fault localization: draw a box where the problem is, name the fault class, and report how confident the model is. It checks the six visual fault classes only. It does not verify the full logic of the algorithm.
            </p>
          </Reveal>
          <div className="grid gap-px overflow-hidden rounded-2xl bg-[#0B1B20]/10 sm:grid-cols-2 lg:grid-cols-3">
            {faults.map((f, i) => (
              <div key={f.c} className="group bg-[#FBF9F4] p-6 transition hover:bg-white">
                <span className={`${F.mono} text-xs text-[#0E8F83]`}>{String(i + 1).padStart(2, "0")}</span>
                <p className={`${F.mono} mt-3 text-sm font-bold`}>{f.c}</p>
                <p className="mt-1 text-sm leading-6 text-[#5B6F73]">{f.d}</p>
              </div>
            ))}
          </div>
          <Fig src="/images/eacf/fig_faults.png" w={1488} h={992} alt="Examples of the six fault categories" cap="Fig. 2.2 · One example of each fault category (red boxes mark the fault region)" />
          <p className="max-w-3xl text-[15px] leading-7 text-[#5B6F73]">
            For absent parts such as a missing start symbol, the box is drawn around the empty region where the part should be, so the model learns where feedback belongs even though there is no object to outline.
          </p>
        </div>
      </section>

      {/* ========================= 02 DATASET ========================= */}
      <section className="bg-[#E9E3D6] py-24">
        <div className={`${wrap} space-y-12`}>
          <div className="max-w-3xl">
            <Eyebrow n="02">The dataset</Eyebrow>
            <H2>No public dataset existed, so we built one.</H2>
            <p className="mt-6 text-lg leading-8 text-[#40565B]">
              Two datasets were annotated from scratch with the same six classes, in YOLO and COCO formats. Dataset 2 is used only for testing and deliberately mixes digital and handwritten charts.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-8">
              <p className={`${F.mono} text-xs font-bold tracking-wider text-[#0E8F83]`}>Dataset 1 · training & validation</p>
              <p className={`${F.serif} mt-3 text-7xl`}><CountUp value="750" /></p>
              <p className="mt-3 text-[15px] leading-7 text-[#40565B]">
                Digital flowcharts: <b>150 correct</b> and <b>600 faulty</b>, with 100 faulty images for each of the six classes and exactly one fault per faulty image.
              </p>
            </div>
            <div className="rounded-3xl bg-[#07161B] p-8 text-white">
              <p className={`${F.mono} text-xs font-bold tracking-wider text-[#F5A524]`}>Dataset 2 · independent test</p>
              <p className={`${F.serif} mt-3 text-7xl`}><CountUp value="90" /></p>
              <p className="mt-3 text-[15px] leading-7 text-white/75">
                <b className="text-white">45 digital</b> (each with two fault types) and <b className="text-white">45 handwritten</b> (one to four faults each, unbalanced). In total, <b className="text-white">154 fault boxes</b>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-[#0B1B20]/10 bg-white/70 p-6 sm:p-8">
            <div>
              <p className={`${F.mono} text-xs font-bold tracking-wider text-[#0E8F83]`}>Open data</p>
              <p className="mt-1 text-xl font-semibold">Download the dataset</p>
              <p className="mt-1 max-w-xl text-[15px] leading-6 text-[#40565B]">Both annotated datasets with the six fault classes, in YOLO and COCO formats.</p>
            </div>
            <ExtLink tone="dark" icon="download" href={LINKS.dataset}>Get the dataset</ExtLink>
          </div>
        </div>
      </section>

      {/* ========================= 03 PIPELINE ========================= */}
      <section id="pipeline" className="bg-[#07161B] py-24 text-white">
        <div className={`${wrap} space-y-12`}>
          <div className="max-w-3xl">
            <Eyebrow n="03" dark>The pipeline</Eyebrow>
            <H2 dark>Follow one flowchart through the system.</H2>
            <p className="mt-6 text-lg leading-8 text-white/70">
              Each detector was trained on Dataset 1, then all of them run on a test image. Preprocessing is applied to handwritten images only, so digital inputs are never altered. Click or tap a model in the pool to leave it out of the ensemble, or a technique to pin it.
            </p>
          </div>
          <Pipeline />
          <div className="space-y-4 pt-6">
            <Fig dark src="/images/eacf/eacf-preprocessing.png" w={1400} h={624} alt="Handwritten flowchart preprocessing pipeline" cap="Preprocessing for handwritten photos → clean 1024 × 1024 input" />
          </div>
        </div>
      </section>

      {/* ========================= 04 EACF ========================= */}
      <section id="method" className="py-24">
        <div className={`${wrap} space-y-14`}>
          <div className="max-w-3xl">
            <Eyebrow n="04">The method</Eyebrow>
            <H2>Trust the expert. Let the others check the work.</H2>
            <p className="mt-6 text-lg leading-8 text-[#40565B]">
              Classical ensembles treat every detector as equally reliable for every fault. The thesis shows they are not. EACF picks a <b className="text-[#0B1B20]">leader per fault class</b> and lets the other models, the <b className="text-[#0B1B20]">supports</b>, change the answer only when at least <b className="text-[#0B1B20]">K</b> of them agree.
            </p>
          </div>

          {/* interactive rules */}
          <div className="grid gap-6 rounded-3xl bg-[#07161B] p-5 text-white sm:p-8 lg:grid-cols-[320px_1fr]">
            <div role="tablist" aria-label="EACF decision rules" className="flex gap-2 lg:flex-col">
              {rules.map((r, i) => (
                <button
                  key={r.k}
                  role="tab"
                  aria-selected={rule === i}
                  onClick={() => setRule(i)}
                  className={`flex-1 rounded-2xl border px-5 py-4 text-left transition lg:flex-none ${rule === i ? "border-[#F5A524] bg-[#F5A524]/10" : "border-white/10 hover:border-white/30"}`}
                >
                  <span className={`${F.mono} text-[11px] font-bold tracking-wider ${rule === i ? "text-[#F5A524]" : "text-white/50"}`}>{r.k}</span>
                  <span className="mt-1 hidden text-sm font-semibold text-white/90 lg:block">{r.t}</span>
                </button>
              ))}
            </div>
            <div role="tabpanel" key={rule} className="eacf-rise rounded-3xl border border-white/10 bg-white/4 p-7 sm:p-10" style={{ animationDuration: ".45s" }}>
              <h3 className={`${F.serif} text-3xl sm:text-4xl`}>{R.t}</h3>
              <p className="mt-4 max-w-2xl leading-7 text-white/70">{R.d}</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {R.chips.map(([a, b, tn], i) => (
                  <div key={a} className={`eacf-rise rounded-xl border p-4 ${tone[tn]}`} style={{ animationDelay: `${0.15 + i * 0.12}s`, animationDuration: ".45s" }}>
                    <p className={`${F.mono} text-[10px] font-bold tracking-wider opacity-70`}>{a}</p>
                    <p className="mt-1 text-sm font-semibold">{b}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* leaders */}
          <div className="space-y-5">
            <h3 className={`${F.serif} text-3xl`}>Different faults, different experts</h3>
            <p className="max-w-3xl text-[15px] leading-7 text-[#5B6F73]">
              The leader is the model with the highest class AP@0.5:0.95. No model leads everywhere. Each dominant leader below was chosen in 11 of 16 model combinations.
            </p>
            <div className="divide-y divide-[#0B1B20]/10 rounded-2xl border border-[#0B1B20]/10 bg-white">
              {leaders.map((l) => (
                <div key={l.c} className="grid items-center gap-2 px-5 py-4 sm:grid-cols-[200px_150px_1fr_60px] sm:gap-4">
                  <span className={`${F.mono} text-[13px] font-semibold`}>{l.c}</span>
                  <span className="text-sm font-semibold text-[#0E8F83]">{l.m}</span>
                  <Bar pct={(l.ap / 0.7) * 100} track="bg-[#0B1B20]/[0.07]" className="bg-[#0E8F83]" h="h-2" />
                  <span className={`${F.mono} text-xs text-[#40565B] sm:text-right`}>{l.ap.toFixed(3)}</span>
                </div>
              ))}
            </div>
            <p className="text-[13px] leading-6 text-[#5B6F73]">
              missing_arrow stays hard for every model (best class AP 0.068), because an absent arrow has no pixels to detect.
            </p>
          </div>

          <div className="mx-auto max-w-280"><Fig src="/images/eacf/eacf-architecture.svg" w={881} h={1315} alt="EACF architecture diagram" cap="Fig. 3.6 · Architecture of EACF: leaders keep, supports add or correct" /></div>
        </div>
      </section>

      {/* ========================= 05 MODELS ========================= */}
      <section className="bg-[#E9E3D6] py-24">
        <div className={`${wrap} space-y-12`}>
          <div className="max-w-3xl">
            <Eyebrow n="05">The models</Eyebrow>
            <H2>Five detectors, five different strengths.</H2>
            <p className="mt-6 text-lg leading-8 text-[#40565B]">
              All five were trained on the same 750 digital images. Each card shows how the model did on new digital and handwritten charts (mAP@0.5:0.95, Dataset 2) and which fault classes it leads in EACF.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {dh.map((r) => {
              const led = leaders.filter((l) => l.m === r.m).map((l) => l.c);
              return (
                <div key={r.m} className="rounded-3xl bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_25px_50px_-30px_rgba(0,0,0,0.5)]">
                  <p className={`${F.mono} text-[11px] font-bold tracking-wider text-[#0E8F83]`}>{family[r.m]}</p>
                  <h3 className={`${F.serif} mt-2 text-4xl`}>{r.m}</h3>
                  <div className="mt-5 space-y-3">
                    {([["Digital", r.d, "bg-[#0B1B20]"], ["Handwritten", r.h, "bg-[#F5A524]"]] as const).map(([lab, v, c]) => (
                      <div key={lab}>
                        <div className="mb-1 flex justify-between text-[12px]"><span className="font-semibold">{lab}</span><span className={F.mono}>{v.toFixed(3)}</span></div>
                        <Bar pct={(v / 0.6) * 100} track="bg-[#0B1B20]/[0.07]" className={c} h="h-2" />
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 text-[13px] leading-5 text-[#5B6F73]">
                    {led.length ? <>Leads: <span className={`${F.mono} text-[#0B1B20]`}>{led.join(", ")}</span></> : "Leads no class on its own, but still acts as a support."}
                  </p>
                </div>
              );
            })}
            <div className="rounded-3xl bg-[#07161B] p-6 text-white">
              <p className={`${F.mono} text-[11px] font-bold tracking-wider text-[#F5A524]`}>Ensemble</p>
              <h3 className={`${F.serif} mt-2 text-4xl`}>EACF</h3>
              <p className={`${F.serif} mt-5 text-6xl text-[#7EF0E1]`}>0.4628</p>
              <p className="mt-1 text-[13px] text-white/60">mAP@0.5:0.95 on all 90 test images, four models, K = 2</p>
              <p className="mt-5 text-[13px] leading-5 text-white/70">151.4 M parameters in total · 552 ms per image · fusion adds under 1 ms.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-[#0B1B20]/10 bg-white/70 p-6 sm:p-8">
            <div>
              <p className={`${F.mono} text-xs font-bold tracking-wider text-[#0E8F83]`}>Open models</p>
              <p className="mt-1 text-xl font-semibold">Download the trained models</p>
              <p className="mt-1 max-w-xl text-[15px] leading-6 text-[#40565B]">Weights for the five detectors, so you can reproduce the results or run them on your own flowcharts.</p>
            </div>
            <ExtLink tone="dark" icon="download" href={LINKS.models}>Get the models</ExtLink>
          </div>
        </div>
      </section>

      {/* ========================= 06 RESULTS ========================= */}
      <section id="results" className="py-24">
        <div className={`${wrap} space-y-16`}>
          <div className="max-w-3xl">
            <Eyebrow n="06">The results</Eyebrow>
            <H2>The honest number is smaller, and still useful.</H2>
            <p className="mt-6 text-lg leading-8 text-[#40565B]">
              When leaders are chosen on the test images themselves, EACF scores 0.4848, the highest of all. That number is optimistic. Choosing leaders with <b>cross-fitting</b> removes the bias and gives 0.4628: better than any single model, but behind confidence-weighted voting.
            </p>
          </div>

          {/* method comparison */}
          <div className="rounded-3xl bg-white p-6 shadow-[0_25px_60px_-40px_rgba(0,0,0,0.5)] sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm font-bold">Best configuration of each method · 90 test images, 154 fault boxes</p>
              <div role="group" aria-label="Metric" className="flex rounded-full bg-[#0B1B20]/5 p-1 text-xs font-bold">
                {([["map", "mAP@0.5:0.95"], ["ds", "Detection Score"]] as const).map(([k, label]) => (
                  <button key={k} onClick={() => setMetric(k)} aria-pressed={metric === k} className={`rounded-full px-4 py-2 transition ${metric === k ? "bg-[#0B1B20] text-white" : "text-[#40565B]"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mt-8 space-y-4">
              {sorted.map((m, i) => (
                <li key={m.n} className="grid items-center gap-2 sm:grid-cols-[230px_1fr_70px] sm:gap-4">
                  <div>
                    <p className="text-sm font-bold">
                      <span className={`${F.mono} mr-2 text-xs text-[#0E8F83]`}>{String(i + 1).padStart(2, "0")}</span>
                      {m.n}
                    </p>
                    <p className={`${F.mono} text-[11px] ${m.warn ? "text-[#C2410C]" : "text-[#5B6F73]"}`}>{m.s} · TP {m.tp} / FP {m.fp} / FN {m.fn}</p>
                  </div>
                  <Bar
                    pct={(m[metric] / 0.6) * 100}
                    h="h-4"
                    track="bg-[#0B1B20]/[0.06]"
                    className={m.hl ? "bg-[#0E8F83]" : m.warn ? "bg-[#F5A524]/70 bg-[repeating-linear-gradient(45deg,transparent_0_6px,rgba(255,255,255,.45)_6px_12px)]" : "bg-[#0B1B20]/70"}
                  />
                  <span className={`${F.mono} text-sm font-bold sm:text-right`}>{m[metric].toFixed(4)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 rounded-xl bg-[#F3EFE6] p-4 text-[13px] leading-6 text-[#40565B]">
              <b>Why the ranking changes.</b> mAP@0.5:0.95 rewards tight boxes. Detection Score is TP / (TP + FP + FN) at IoU 0.50 and confidence 0.30, so every false alarm and every miss counts. Confidence-weighted voting has far fewer false positives (11 vs 40), while EACF finds more faults (100 vs 90 true positives). The two methods make different trade-offs.
            </p>
          </div>

          {/* digital vs handwritten */}
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <h3 className={`${F.serif} text-4xl`}>Handwriting breaks most models.</h3>
              <p className="mt-4 leading-7 text-[#40565B]">
                Every detector scores lower on handwritten flowcharts. YOLO26m is the second best model on digital images but finds only 1 of 64 handwritten faults. Faster R-CNN is the most robust single model. EACF with cross-fitted leaders reached 0.3531 on handwritten flowcharts, the best of all configurations.
              </p>
              <p className="mt-4 text-[13px] leading-6 text-[#5B6F73]">
                Validation score is not generalization: RT-DETRv2 led on Dataset 1 (0.7171) but dropped to 0.4487 on new digital images.
              </p>
            </div>
            <div className="space-y-5 rounded-3xl bg-white p-6 sm:p-8">
              <div className={`${F.mono} flex gap-5 text-[11px] font-bold tracking-wider`}>
                <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-[#0B1B20]" />Digital</span>
                <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-[#F5A524]" />Handwritten</span>
              </div>
              {dh.map((r) => (
                <div key={r.m} className="grid items-center gap-2 sm:grid-cols-[110px_1fr]">
                  <span className="text-sm font-semibold">{r.m}</span>
                  <div className="space-y-1.5">
                    {([["d", "bg-[#0B1B20]"], ["h", "bg-[#F5A524]"]] as const).map(([k, c]) => (
                      <div key={k} className="flex items-center gap-3">
                        <div className="flex-1"><Bar pct={(r[k] / 0.6) * 100} h="h-2.5" track="bg-[#0B1B20]/[0.06]" className={c} /></div>
                        <span className={`${F.mono} w-12 text-right text-[11px]`}>{r[k].toFixed(3)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <p className={`${F.mono} text-[10px] tracking-wider text-[#5B6F73]`}>mAP@0.5:0.95 on Dataset 2</p>
            </div>
          </div>

          {/* cost */}
          <div className="grid gap-5 md:grid-cols-3">
            {[
              ["210 ms", "Faster R-CNN", "43.3 M parameters · 4.75 FPS on a Tesla T4"],
              ["552 ms", "EACF, four models", "151.4 M parameters · 1.81 FPS · fusion adds < 1 ms"],
              ["≈ 2.6×", "time for +0.0277 mAP", "No ensemble runs in real time"],
            ].map(([v, t, d], i) => (
              <div key={t} className={`rounded-2xl border p-7 ${i === 2 ? "border-[#F5A524] bg-[#F5A524]/15" : "border-[#0B1B20]/10 bg-white"}`}>
                <p className={`${F.serif} text-5xl`}>{v}</p>
                <p className="mt-3 text-sm font-bold">{t}</p>
                <p className="mt-1 text-[13px] leading-5 text-[#5B6F73]">{d}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <Fig src="/images/eacf/eacf-ranking.png" w={1600} h={900} alt="Ranking of detection and ensemble methods" cap="Overall ranking of all methods on Dataset 2, by Detection Score" />
            <Fig src="/images/eacf/eacf-leaders.png" w={919} h={473} alt="Leader selection frequency heatmap" cap="Fig. 4.1 · How often EACF picked each model as leader, per fault class" />
          </div>
        </div>
      </section>

      {/* ========================= 07 WINDOWS APP ========================= */}
      <section id="app" className="bg-[#07161B] py-24 text-white">
        <div className={`${wrap} space-y-12`}>
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <Eyebrow n="07" dark>The Windows app</Eyebrow>
              <H2 dark>From experiment to a desktop tool.</H2>
            </div>
            <p className="text-lg leading-8 text-white/70">
              The Windows prototype is a visual workflow builder. Drag model, ensemble and preprocessing blocks onto a canvas, connect them to an image and run. Every model and the ensemble get their own result card, which opens in a full workspace with the annotated chart and a fault breakdown.
            </p>
          </div>

          

          {APP_VIDEO ? (
            <video src={APP_VIDEO} controls muted loop playsInline className="w-full rounded-2xl border border-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]" />
          ) : APP_SCREENSHOT ? (
            <div className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
              <Image src={APP_SCREENSHOT} alt="Screenshot of the EACF Windows prototype" width={1600} height={1000} className="h-auto w-full" />
            </div>
          ) : (
            <AppDemo />
          )}

          <ol className="grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Add an image", "Drop a digital chart or a photo of a handwritten page."],
              ["Build a workflow", "Add model, ensemble and preprocessing blocks. They connect to the image."],
              ["Run it", "Run the connected workflow. Each model and the ensemble get a result card."],
              ["Open a result", "See the annotated chart, fault breakdown and summary. Save as PDF or PNG."],
            ].map(([t, d], i) => (
              <li key={t} className="bg-[#07161B] p-6">
                <span className={`${F.mono} text-xs text-[#F5A524]`}>{i + 1}</span>
                <p className="mt-3 font-bold">{t}</p>
                <p className="mt-1 text-[13px] leading-5 text-white/60">{d}</p>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-[#F5A524]/40 bg-[#F5A524]/10 p-6 sm:p-8">
            <div className="max-w-xl">
              <p className={`${F.mono} text-xs font-bold tracking-wider text-[#F5A524]`}>Full experience</p>
              <p className={`${F.serif} mt-2 text-3xl sm:text-4xl`}>Run the real app on your PC.</p>
              <p className="mt-2 text-[15px] leading-7 text-white/70">The demo below is simulated. The Windows app runs the real detectors and ensembles on your own flowcharts. Download the .exe from the latest GitHub release.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ExtLink icon="download" href={LINKS.exe}>Download for Windows (.exe)</ExtLink>
              <ExtLink tone="ghost" icon="github" href={LINKS.repo}>View on GitHub</ExtLink>
            </div>
          </div>
        </div>
      </section>

      {/* ========================= 08 LIMITS ========================= */}
      <section className="py-24">
        <div className={`${wrap} grid gap-12 lg:grid-cols-[0.8fr_1.2fr]`}>
          <div>
            <Eyebrow n="08">Reflection</Eyebrow>
            <H2>What I would not claim.</H2>
          </div>
          <div className="divide-y divide-[#0B1B20]/15 border-y border-[#0B1B20]/15">
            {[
              ["The test set is small.", "90 images and 154 boxes. The 0.0007 gap between in-sample EACF and confidence-weighted voting is a tie, not a win."],
              ["Leader selection needs its own data.", "Cross-fitting used two folds of 45 images, and each leader came from 8 to 19 boxes per class. A fully independent validation split is the next step to confirm the advantage over simple voting."],
              ["Accuracy is not the whole product.", "Ensembles cost about 2.6× the inference time of the best single model. Choosing a method means choosing between precision, recall and speed."],
            ].map(([t, d]) => (
              <div key={t} className="py-6">
                <h3 className="text-lg font-bold">{t}</h3>
                <p className="mt-2 max-w-xl text-[15px] leading-7 text-[#40565B]">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= 09 ABOUT ========================= */}
      <section className="bg-[#E9E3D6] py-24">
        <div className={`${wrap} grid items-center gap-16 lg:grid-cols-[400px_1fr]`}>
          <div className="relative mx-auto w-full max-w-100">
            <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-[110%] w-[110%] rotate-12 rounded-full border border-[#F5A524]/60" />
            <div className="relative aspect-4/5 w-full overflow-hidden rounded-b-3xl rounded-t-[200px] bg-[#07161B]">
              {ME.photo ? (
                <Image src={ME.photo} alt={`Portrait of ${ME.name}`} fill sizes="400px" className="object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.06)_1px,transparent_1px)] bg-size-[32px_32px]">
                  <span className={`${F.serif} text-8xl text-[#F5A524]`}>{ME.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <Eyebrow n="09">About me</Eyebrow>
              <h2 className={`${F.serif} text-5xl sm:text-6xl`}>Hi, I&rsquo;m {ME.name}.</h2>
              <p className={`${F.serif} text-3xl italic text-[#0E8F83]`}>{ME.role}</p>
            </div>
            <p className="max-w-2xl text-lg leading-8 text-[#40565B]">{ME.bio}</p>
            <div className="rounded-2xl border-l-4 border-[#F5A524] bg-white/70 p-6">
              <p className={`${F.mono} text-[11px] font-semibold tracking-wider text-[#0E8F83]`}>What I am looking for</p>
              <p className="mt-2 max-w-xl leading-7">{ME.objective}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ME.skills.map((s) => (
                <span key={s} className="rounded-full border border-[#0B1B20]/15 px-4 py-2 text-[13px] font-semibold transition hover:border-[#0E8F83] hover:text-[#0E8F83]">{s}</span>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              {ME.links.map((l, i) => (
                <a key={l.l} href={l.h} target={l.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={`rounded-full px-7 py-3.5 text-sm font-semibold transition ${i === 0 ? "bg-[#07161B] text-white hover:bg-[#0E8F83]" : "border border-[#07161B]/30 hover:border-[#0E8F83] hover:text-[#0E8F83]"}`}>
                  {l.l}
                </a>
              ))}
              <Link href="/projects" className="rounded-full border border-[#07161B]/30 px-7 py-3.5 text-sm font-semibold transition hover:border-[#0E8F83] hover:text-[#0E8F83]">More projects</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ======================== FOOTER ======================== */}
      <footer className="bg-[#07161B]">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-6 py-12`}>
          <div>
            <p className={`${F.mono} text-xs font-semibold tracking-widest text-[#7EF0E1]`}>Thanks for reading</p>
            <p className={`${F.serif} mt-2 text-4xl text-white`}>EACF</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={LINKS.repo} target="_blank" rel="noreferrer noopener" className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#7EF0E1] hover:text-[#7EF0E1]">Source code</a>
            <Link href="/projects" className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#7EF0E1] hover:text-[#7EF0E1]">All projects</Link>
            <a href="#top" className="rounded-full bg-[#F5A524] px-6 py-3 text-sm font-bold text-[#07161B]">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </article>
  );
}