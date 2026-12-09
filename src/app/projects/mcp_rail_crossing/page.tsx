"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Saira_Condensed,
  JetBrains_Mono,
  Public_Sans,
} from "next/font/google";

/* ------------------------------------------------------------------ */
/*  Fonts: industrial signage display, civic sans body, mono for logs  */
/* ------------------------------------------------------------------ */
const display = Saira_Condensed({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--rc-display",
});
const body = Public_Sans({
  subsets: ["latin"],
  variable: "--rc-body",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--rc-mono",
});

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */
const BACK_HREF = "/"; // change to "/#projects" if that's where your list lives

const project = {
  title: "Railway Crossing Management",
  overview:
    "An Arduino-based railway crossing management system developed as part of a university course project. The project explores how embedded systems can automate railway crossing operations to improve safety and reduce the need for manual intervention.",
  problem: [
    "Manually operated railway crossings can introduce delays and human error",
    "Railway crossings require a reliable mechanism to alert road users when a train is approaching",
    "Coordinating warning signals and crossing barriers requires timely control",
    "The project required implementing a practical automation concept using embedded hardware",
  ],
  solution: [
    "Designed an Arduino-based railway crossing automation prototype",
    "Implemented control logic to coordinate railway crossing operations",
    "Explored automated warning indicators and barrier control mechanisms",
    "Applied embedded programming concepts to simulate a real-world railway safety system",
  ],
  spec: [
    { k: "Category", v: "IoT and embedded systems" },
    { k: "Context", v: "University course project" },
    { k: "Duration", v: "Academic project" },
    { k: "My role", v: "Embedded systems developer" },
    { k: "Built on", v: "Arduino" },
  ],
  impact:
    "Demonstrated the practical application of Arduino and embedded systems concepts through an automated railway crossing prototype.",
  stat: "Arduino",
  statLabel: "Automated railway crossing prototype",
};

/* Add local photos and YouTube links here. For YouTube videos, paste the normal
   watch URL, youtu.be URL, Shorts URL, or embed URL into src. */
const media: { kind: "image" | "video"; src: string; label: string; caption: string }[] = [
  {
    kind: "image",
    src: "/images/mcp_rail_crossing/demo.jpeg",
    label: "Project photo",
    caption: "Railway crossing management prototype",
  },
  {
    kind: "image",
    src: "/images/mcp_rail_crossing/demo2.jpeg",
    label: "UI photo",
    caption: "Prototype demo, part 1",
  },
  {
    kind: "video",
    src: "https://youtu.be/K8c4KNi4Wc0?si=90-wYxZ9Pmmq1PIf",
    label: "Video 1",
    caption: "Prototype demonstration",
  },
];

/* Converts common YouTube URL formats into an embeddable player URL. */
function getYouTubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    let id = "";

    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v") ?? "";
      } else {
        const parts = url.pathname.split("/").filter(Boolean);
        if (["embed", "shorts", "live"].includes(parts[0] ?? "")) id = parts[1] ?? "";
      }
    }

    return /^[A-Za-z0-9_-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&disablekb=1&playsinline=1&loop=1&playlist=${id}`
      : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/*  Crossing simulator: logic                                          */
/* ------------------------------------------------------------------ */
type SimState = "idle" | "warning" | "lowering" | "closed" | "raising";

const HEAD_MAX = 1620; // train head travel: tail leaves the right edge here
const TRAIN_LEN = 608;
const SPEED = 300; // scene units per second
const OPEN_DEG = 78;

const STATE_TEXT: Record<SimState, string> = {
  idle: "Crossing open",
  warning: "Warning lamps on",
  lowering: "Barriers lowering",
  closed: "Crossing closed",
  raising: "Barriers raising",
};
const LOG_TEXT: Record<SimState, string> = {
  idle: "Barriers up. Lamps off.",
  warning: "Train detected. Warning lamps on.",
  lowering: "Barriers lowering.",
  closed: "Barriers down. Train on the crossing.",
  raising: "Train clear. Barriers raising.",
};

/* where the train head is decides everything, like a sensor would */
function stateOf(h: number): SimState {
  if (h < 120) return "idle";
  if (h < 220) return "warning";
  if (h < 330) return "lowering";
  if (h < 1270) return "closed";
  if (h < 1370) return "raising";
  return "idle";
}
const ease = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function openFrac(h: number) {
  if (h <= 220) return 1;
  if (h < 330) return 1 - ease((h - 220) / 110);
  if (h <= 1270) return 0;
  if (h < 1370) return ease((h - 1270) / 100);
  return 1;
}
const fmt = (s: number) =>
  `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;

/* centre line dashes, drawn in perspective */
const DASHES = [
  [236, 246],
  [256, 270],
  [282, 302],
  [318, 344],
  [360, 394],
  [412, 440],
].map(([y1, y2]) => {
  const w = (y: number) => (2 + (y - 230) * 0.032) / 2;
  return `${500 - w(y1)},${y1} ${500 + w(y1)},${y1} ${500 + w(y2)},${y2} ${500 - w(y2)},${y2}`;
});
const SLEEPERS = Array.from({ length: 40 }, (_, i) => i * 26 + 4);

function Lamp({ cx, cy, phase, r = 13 }: { cx: number; cy: number; phase: "a" | "b"; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 6} fill="#14181C" />
      <circle cx={cx} cy={cy} r={r} fill="#4A0E14" />
      <g className={`rc-glow ${phase}`}>
        <circle cx={cx} cy={cy} r={r + 10} fill="rgba(255,42,58,.28)" />
        <circle cx={cx} cy={cy} r={r} fill="#FF2A3A" />
        <circle cx={cx - r * 0.32} cy={cy - r * 0.32} r={r * 0.28} fill="#FFC2C6" />
      </g>
    </g>
  );
}

function Mast({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 5} y={140} width="10" height="275" fill="#14181C" />
      <rect x={x - 10} y={408} width="20" height="9" rx="1" fill="#14181C" />
      <g transform={`translate(${x} 166)`}>
        <g transform="rotate(35)">
          <rect x="-64" y="-9" width="128" height="18" rx="2" fill="#fff" stroke="#CF1F2E" strokeWidth="3" />
        </g>
        <g transform="rotate(-35)">
          <rect x="-64" y="-9" width="128" height="18" rx="2" fill="#fff" stroke="#CF1F2E" strokeWidth="3" />
        </g>
      </g>
      <rect x={x - 52} y="212" width="104" height="10" rx="2" fill="#14181C" />
      <Lamp cx={x - 30} cy={236} phase="a" />
      <Lamp cx={x + 30} cy={236} phase="b" />
    </g>
  );
}

function Wheels({ cx }: { cx: number }) {
  return (
    <g>
      <rect x={cx - 18} y="-14" width="36" height="6" rx="2" fill="#1B2A30" />
      {[-11, 11].map((o) => (
        <g key={o}>
          <circle cx={cx + o} cy="-8" r="8" fill="#1B2A30" />
          <circle cx={cx + o} cy="-8" r="3" fill="#9AA6AB" />
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Crossing simulator: component                                      */
/* ------------------------------------------------------------------ */
function CrossingSim({ onLamps }: { onLamps: (on: boolean) => void }) {
  const [stateName, setStateName] = useState<SimState>("idle");
  const [pos, setPos] = useState<0 | 1 | 2>(0);
  const [running, setRunning] = useState(false);
  const [bell, setBell] = useState(false);
  const [log, setLog] = useState<{ id: number; t: string; msg: string }[]>([]);

  const trainRef = useRef<SVGGElement>(null);
  const armL = useRef<SVGGElement>(null);
  const armR = useRef<SVGGElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const head = useRef(0);
  const st = useRef<SimState | null>(null);
  const posRef = useRef<0 | 1 | 2>(0);
  const runningRef = useRef(false);
  const raf = useRef(0);
  const t0 = useRef(0);
  const idRef = useRef(0);
  const audio = useRef<AudioContext | null>(null);

  const apply = useCallback((h: number) => {
    head.current = h;
    trainRef.current?.setAttribute("transform", `translate(${h - TRAIN_LEN} 306)`);
    const a = OPEN_DEG * openFrac(h);
    armL.current?.setAttribute("transform", `translate(225 380) rotate(${-a})`);
    armR.current?.setAttribute("transform", `translate(775 380) scale(-1 1) rotate(${-a})`);
    if (rangeRef.current) rangeRef.current.value = String(Math.round(h));

    const next = stateOf(h);
    if (next !== st.current) {
      const first = st.current === null;
      st.current = next;
      setStateName(next);
      const id = ++idRef.current;
      const t = fmt((performance.now() - t0.current) / 1000);
      const msg = first ? "Crossing open. Waiting for a train." : LOG_TEXT[next];
      setLog((l) => [...l.slice(-39), { id, t, msg }]);
    }
    const p: 0 | 1 | 2 = h <= 0 ? 0 : h >= HEAD_MAX ? 2 : 1;
    if (p !== posRef.current) {
      posRef.current = p;
      setPos(p);
    }
  }, []);

  const pause = useCallback(() => {
    cancelAnimationFrame(raf.current);
    runningRef.current = false;
    setRunning(false);
  }, []);

  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    runningRef.current = true;
    setRunning(true);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const h = head.current + (SPEED * dt) / 1000;
      if (h >= HEAD_MAX) {
        apply(HEAD_MAX);
        runningRef.current = false;
        setRunning(false);
        return;
      }
      apply(h);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [apply]);

  /* the one orchestrated moment: a train passes once on load */
  useEffect(() => {
    t0.current = performance.now();
    apply(0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => {
      if (!reduce) run();
    }, 900);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(raf.current);
      runningRef.current = false;
    };
  }, [apply, run]);

  useEffect(() => {
    onLamps(stateName !== "idle");
  }, [stateName, onLamps]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  /* optional crossing bell, synthesised so there is no audio file to ship */
  useEffect(() => {
    const ctx = audio.current;
    if (!bell || !ctx || stateName === "idle") return;
    let flip = false;
    const ding = () => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = flip ? 1020 : 1240;
      flip = !flip;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.26);
    };
    ding();
    const id = window.setInterval(ding, 500);
    return () => window.clearInterval(id);
  }, [bell, stateName]);

  const toggleBell = () => {
    if (!audio.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audio.current = new AC();
    }
    audio.current.resume();
    setBell((b) => !b);
  };

  const onRun = () => {
    if (runningRef.current) {
      pause();
      return;
    }
    if (head.current >= HEAD_MAX) apply(0);
    run();
  };

  const lit = stateName !== "idle";
  const runLabel = running
    ? "Pause"
    : pos === 2
    ? "Send another train"
    : pos === 1
    ? "Resume"
    : "Send a train";

  return (
    <div className="rc-sim">
      <svg
        className={"rc-scene" + (lit ? " lit" : "")}
        viewBox="0 0 1000 440"
        role="img"
        aria-label="A railway level crossing. Warning lamps flash and the barriers lower as a train approaches, then lift once it has passed."
      >
        <defs>
          <pattern id="rc-stripe" width="36" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)">
            <rect width="36" height="14" fill="#fff" />
            <rect width="18" height="14" fill="#CF1F2E" />
          </pattern>
        </defs>

        {/* ground and horizon */}
        <rect x="0" y="0" width="1000" height="440" fill="#E9EFEF" />
        <path d="M0 238 C90 200 190 205 280 238 Z" fill="#D5DFDE" />
        <path d="M600 238 C720 196 880 204 1000 238 Z" fill="#D5DFDE" />
        <rect x="0" y="230" width="1000" height="210" fill="#D3DBDA" />

        {/* railway: ballast, sleepers */}
        <rect x="0" y="284" width="1000" height="44" fill="#A3ADAC" />
        {SLEEPERS.map((x) => (
          <rect key={x} x={x} y="287" width="10" height="38" fill="#7D8887" />
        ))}

        {/* road */}
        <polygon points="455,230 545,230 810,440 190,440" fill="#2B3238" />
        <line x1="459" y1="230" x2="205" y2="440" stroke="#F3F4F4" strokeWidth="3" opacity=".85" />
        <line x1="541" y1="230" x2="795" y2="440" stroke="#F3F4F4" strokeWidth="3" opacity=".85" />
        {DASHES.map((p, i) => (
          <polygon key={i} points={p} fill="#F3F4F4" />
        ))}

        {/* rails run across the road */}
        <rect x="0" y="293" width="1000" height="5" fill="#5C6668" />
        <rect x="0" y="306" width="1000" height="6" fill="#20272C" />

        {/* train */}
        <g ref={trainRef} transform="translate(-608 306)">
          {[0, 156, 312].map((x0) => (
            <g key={x0}>
              <rect x={x0} y="-60" width="150" height="50" rx="4" fill="#00858D" />
              <rect x={x0 + 6} y="-66" width="138" height="8" rx="3" fill="#1B2A30" />
              {[0, 1, 2, 3, 4].map((k) => (
                <rect key={k} x={x0 + 12 + k * 27} y="-50" width="20" height="16" rx="3" fill="#E6F0F1" />
              ))}
              <rect x={x0} y="-30" width="150" height="4" fill="#fff" />
              <rect x={x0} y="-25" width="150" height="3" fill="#CF1F2E" />
              <rect x={x0 + 2} y="-16" width="146" height="7" fill="#1B2A30" />
              <Wheels cx={x0 + 28} />
              <Wheels cx={x0 + 122} />
              <rect x={x0 + 150} y="-52" width="6" height="38" fill="#1B2A30" />
            </g>
          ))}
          <rect x="462" y="-30" width="6" height="6" fill="#1B2A30" />
          {/* locomotive */}
          <path d="M468 -60 H588 L608 -38 V-10 H468 Z" fill="#00858D" />
          <rect x="474" y="-66" width="110" height="8" rx="3" fill="#1B2A30" />
          <path d="M506 -66 L524 -86 H548 L530 -66" fill="none" stroke="#1B2A30" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="520" y="-90" width="36" height="4" rx="2" fill="#1B2A30" />
          <rect x="560" y="-52" width="22" height="14" rx="2" fill="#E6F0F1" />
          <polygon points="586,-54 600,-40 586,-40" fill="#E6F0F1" />
          {Array.from({ length: 8 }, (_, k) => (
            <rect key={k} x={488 + k * 8} y="-50" width="3" height="28" fill="#0A5F65" />
          ))}
          <rect x="468" y="-30" width="140" height="4" fill="#fff" />
          <rect x="468" y="-25" width="140" height="3" fill="#CF1F2E" />
          <rect x="470" y="-16" width="136" height="7" fill="#1B2A30" />
          <circle cx="605" cy="-22" r="3.5" fill="#FFF2B0" />
          <Wheels cx={494} />
          <Wheels cx={582} />
        </g>

        {/* signal masts */}
        <Mast x={205} />
        <Mast x={795} />

        {/* barrier posts and arms */}
        <rect x="209" y="372" width="32" height="42" rx="2" fill="#14181C" />
        <rect x="759" y="372" width="32" height="42" rx="2" fill="#14181C" />
        {[
          { ref: armL, t: "translate(225 380) rotate(-78)" },
          { ref: armR, t: "translate(775 380) scale(-1 1) rotate(-78)" },
        ].map((a, i) => (
          <g key={i} ref={a.ref} transform={a.t}>
            <rect x="-38" y="-9" width="38" height="18" rx="2" fill="#14181C" />
            <rect x="0" y="-7" width="270" height="14" fill="url(#rc-stripe)" stroke="#14181C" strokeWidth="2" />
            <Lamp cx={70} cy={0} phase="b" r={5} />
            <Lamp cx={256} cy={0} phase="a" r={5} />
          </g>
        ))}
      </svg>

      <div className="rc-deck">
        <div className="rc-controls">
          <p className="rc-readout" aria-live="polite">
            <i className={"rc-dot" + (lit ? " on" : "")} />
            {STATE_TEXT[stateName]}
          </p>
          <div className="rc-btns">
            <button className="rc-btn" onClick={onRun}>
              {runLabel}
            </button>
            <button className="rc-btn ghost" onClick={toggleBell} aria-pressed={bell}>
              Bell {bell ? "on" : "off"}
            </button>
          </div>
          <label className="rc-slide">
            <span>Train position. Drag to move the train yourself.</span>
            <input
              ref={rangeRef}
              className="rc-range"
              type="range"
              min={0}
              max={HEAD_MAX}
              step={1}
              defaultValue={0}
              aria-valuetext={STATE_TEXT[stateName]}
              onChange={(e) => {
                pause();
                apply(Number(e.target.value));
              }}
            />
          </label>
        </div>

        <div className="rc-logwrap">
          <p className="rc-logh">Control log (simulated)</p>
          <div className="rc-log" ref={logRef} role="log" aria-live="off">
            {log.map((l, i) => (
              <p key={l.id} className={i === log.length - 1 ? "now" : ""}>
                <b>{l.t}</b> {l.msg}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
function Chevron({ dir }: { dir: "left" | "up" }) {
  const rot = dir === "left" ? 180 : -90;
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `rotate(${rot}deg)` }}
      aria-hidden="true"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function Sec({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rc-sec">
      <div className="rc-in rc-grid">
        <div className="rc-h">
          <h2>{title}</h2>
          {note && <p>{note}</p>}
        </div>
        <div className="rc-main">{children}</div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function RailwayCrossingPage() {
  const [progress, setProgress] = useState(0);
  const [lampsOn, setLampsOn] = useState(false);
  const [idx, setIdx] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [zoom, setZoom] = useState(false);

  const onLamps = useCallback((on: boolean) => setLampsOn(on), []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [zoom]);

  const cur = media[idx];
  const videoEmbedUrl = cur.kind === "video" ? getYouTubeEmbedUrl(cur.src) : null;

  return (
    <div className={`rc ${display.variable} ${body.variable} ${mono.variable}`}>
      <style>{css}</style>

      <header className="rc-top">
        <Link href={BACK_HREF} className="rc-back">
          <Chevron dir="left" />
          <span>Portfolio</span>
        </Link>
        <span className={"rc-toplamps" + (lampsOn ? " on" : "")} aria-hidden="true">
          <i />
          <i />
        </span>
        <i className="rc-prog" style={{ width: `${progress * 100}%` }} />
      </header>

      <main>
        {/* ------------------------------ Hero ------------------------------ */}
        <section className="rc-hero">
          <div className="rc-in">
            <h1 className="rc-h1">
              <span>Railway Crossing</span>
              <span>Management</span>
            </h1>
            <p className="rc-lede-s">{project.statLabel}</p>
            <CrossingSim onLamps={onLamps} />
          </div>
        </section>

        {/* ------------------------------ Overview ------------------------------ */}
        <Sec title="Overview">
          <p className="rc-lede">{project.overview}</p>
          <dl className="rc-spec">
            {project.spec.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
              </div>
            ))}
          </dl>
        </Sec>

        {/* ------------------------------ Prototype ------------------------------ */}
        <Sec title="The prototype" note="Photo and video of the working build.">
          <div className="rc-viewer">
            <div className="rc-screen" key={idx}>
              {failed[idx] ? (
                <div className="rc-ph">
                  <strong>{cur.kind === "video" ? "Video goes here" : "Photo goes here"}</strong>
                  <span>{cur.src}</span>
                </div>
              ) : cur.kind === "video" ? (
                videoEmbedUrl ? (
                  <iframe
                    src={videoEmbedUrl}
                    title={cur.caption}
                    allow="autoplay; encrypted-media; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <div className="rc-ph">
                    <strong>Add a valid YouTube link</strong>
                    <span>Paste the video's YouTube URL into the media list's src field.</span>
                  </div>
                )
              ) : (
                <button className="rc-zoom" onClick={() => setZoom(true)} aria-label="View photo full size">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cur.src}
                    alt={cur.caption}
                    onError={() => setFailed((f) => ({ ...f, [idx]: true }))}
                  />
                </button>
              )}
              <span className="rc-br tl" />
              <span className="rc-br tr" />
              <span className={"rc-br bl" + (cur.kind === "video" ? " v" : "")} />
              <span className={"rc-br brr" + (cur.kind === "video" ? " v" : "")} />
            </div>
            <div className="rc-cap">
              <span>{cur.caption}</span>
              <span>
                {idx + 1} of {media.length}
              </span>
            </div>
            <div className="rc-tabs" role="tablist" aria-label="Prototype media">
              {media.map((m, i) => (
                <button
                  key={m.src}
                  role="tab"
                  aria-selected={idx === i}
                  className={"rc-tab" + (idx === i ? " on" : "")}
                  onClick={() => setIdx(i)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </Sec>

        {/* ------------------------------ Problem / solution ------------------------------ */}
        <Sec title="Problem and solution">
          <div className="rc-ps">
            <div className="rc-trace bad">
              <h3>The problem</h3>
              <ul>
                {project.problem.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="rc-trace good">
              <h3>What I built</h3>
              <ul>
                {project.solution.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </Sec>

        {/* -------------------------- Project Circuit ------------------------- */}
        <Sec title="Project Circuit">
          <figure className="rc-board rc-circuit-board">
            <img
              className="rc-circuit-image"
              src="/images/mcp_rail_crossing/circuits.png"
              alt="Circuit image showing the electronic circuit for the railway crossing management project"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="rc-circuit-caption">
              Circuit implementation of the railway crossing management project
            </figcaption>
          </figure>
        </Sec>

        {/* ------------------------------ End ------------------------------ */}
        <section className="rc-end">
          <div className="rc-in">
            <p className="rc-end-stat">{project.stat}</p>
            <p className="rc-end-label">{project.statLabel}</p>
            <p className="rc-end-text">{project.impact}</p>
            <div className="rc-end-actions">
              <Link href={BACK_HREF} className="rc-btn light">
                <Chevron dir="left" />
                Back to portfolio
              </Link>
              <button
                className="rc-btn outline"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                <Chevron dir="up" />
                Back to top
              </button>
            </div>
          </div>
          <div className="rc-arm" aria-hidden="true">
            <span />
          </div>
        </section>
      </main>

      {zoom && cur.kind === "image" && (
        <div className="rc-lb" role="dialog" aria-modal="true" aria-label={cur.caption} onClick={() => setZoom(false)}>
          <button className="rc-lb-close" onClick={() => setZoom(false)}>
            Close
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.src} alt={cur.caption} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles (scoped with the rc- prefix, no Tailwind needed)            */
/* ------------------------------------------------------------------ */
const css = `
.rc{
  --ground:#F3F4F4; --ink:#14181C; --red:#CF1F2E; --teal:#00858D; --line:#C7CECE; --mute:#58636A;
  --haz:repeating-linear-gradient(-45deg,#CF1F2E 0 6px,#fff 6px 12px);
  --haz-l:repeating-linear-gradient(-45deg,#CF1F2E 0 14px,#fff 14px 28px);
  background:var(--ground); color:var(--ink);
  font-family:var(--rc-body),system-ui,sans-serif; font-size:17px; line-height:1.55;
  min-height:100vh; overflow-x:clip;
}
.rc *,.rc *::before,.rc *::after{box-sizing:border-box}
.rc h1,.rc h2,.rc h3,.rc p,.rc ul,.rc dl,.rc dd,.rc figure{margin:0;padding:0}
.rc ul{list-style:none}
.rc button{font:inherit;color:inherit}
.rc a{color:inherit}
.rc :focus-visible{outline:3px solid var(--teal);outline-offset:3px}
.rc-in{max-width:1180px;margin:0 auto;padding:0 24px}

/* top bar */
.rc-top{position:fixed;inset:0 0 auto 0;height:56px;z-index:40;display:flex;align-items:center;justify-content:space-between;padding:0 24px;background:rgba(243,244,244,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:2px solid var(--ink)}
.rc-back{display:inline-flex;align-items:center;gap:6px;text-decoration:none;font-weight:700;font-size:15px;padding:6px 10px 6px 2px}
.rc-back:hover{text-decoration:underline;text-underline-offset:4px}
.rc-toplamps{display:inline-flex;gap:8px}
.rc-toplamps i{width:14px;height:14px;border-radius:50%;background:#C9CFCF;border:2px solid var(--ink);transition:background .15s}
.rc-toplamps.on i:nth-child(1){animation:rc-a 1s steps(1,end) infinite}
.rc-toplamps.on i:nth-child(2){animation:rc-b 1s steps(1,end) infinite}
@keyframes rc-a{0%{background:#FF2A3A}50%{background:#C9CFCF}}
@keyframes rc-b{0%{background:#C9CFCF}50%{background:#FF2A3A}}
.rc-prog{position:absolute;left:0;bottom:-2px;height:6px;background:var(--haz);border-top:2px solid var(--ink);border-right:2px solid var(--ink);transition:width .1s linear}

/* hero */
.rc-hero{padding:104px 0 88px}
.rc-h1{display:flex;flex-direction:column;font-family:var(--rc-display);font-weight:800;font-size:clamp(52px,11vw,150px);line-height:.84;letter-spacing:-.006em}
.rc-lede-s{font-size:clamp(19px,2vw,24px);font-weight:600;margin:22px 0 30px}

/* simulator */
.rc-sim{border:3px solid var(--ink);background:#E9EFEF}
.rc-sim::before{content:"";display:block;height:14px;background:var(--haz-l);border-bottom:3px solid var(--ink)}
.rc-scene{display:block;width:100%;height:auto}
.rc-glow{opacity:0}
.rc-scene.lit .rc-glow{opacity:1;filter:drop-shadow(0 0 6px rgba(255,42,58,.9))}
.rc-scene.lit .rc-glow.a{animation:rc-ga 1s steps(1,end) infinite}
.rc-scene.lit .rc-glow.b{animation:rc-gb 1s steps(1,end) infinite}
@keyframes rc-ga{0%{opacity:1}50%{opacity:0}}
@keyframes rc-gb{0%{opacity:0}50%{opacity:1}}

.rc-deck{display:grid;grid-template-columns:minmax(0,1fr);gap:28px;background:var(--ink);color:#fff;padding:24px;border-top:3px solid var(--ink)}
@media (min-width:880px){.rc-deck{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0}.rc-logwrap{padding-left:32px;border-left:1px solid rgba(255,255,255,.18)}.rc-controls{padding-right:32px}}
.rc-readout{display:flex;align-items:center;gap:12px;font-family:var(--rc-display);font-weight:800;font-size:32px;line-height:1;margin-bottom:18px}
.rc-dot{width:14px;height:14px;border-radius:50%;background:#36C9C0;box-shadow:0 0 0 4px rgba(54,201,192,.25);transition:background .2s,box-shadow .2s}
.rc-dot.on{background:#FF2A3A;box-shadow:0 0 0 4px rgba(255,42,58,.28)}
.rc-btns{display:flex;flex-wrap:wrap;gap:10px}
.rc-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 18px;border:2px solid var(--red);background:var(--red);color:#fff;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;transition:background .15s,color .15s,border-color .15s}
.rc-btn:hover{background:#fff;border-color:#fff;color:var(--red)}
.rc-btn.ghost{background:transparent;border-color:rgba(255,255,255,.55);color:#fff}
.rc-btn.ghost:hover{background:#fff;color:var(--ink)}
.rc-btn.ghost[aria-pressed="true"]{background:#fff;color:var(--ink);border-color:#fff}
.rc-slide{display:block;margin-top:22px}
.rc-slide span{display:block;font-size:14px;color:#A9B8BC;margin-bottom:12px}
.rc-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:12px;margin:0;cursor:pointer;background:linear-gradient(90deg,#3A444B 0 7.4%,#7E2A31 7.4% 20.4%,#CF1F2E 20.4% 78.4%,#7E2A31 78.4% 84.6%,#3A444B 84.6% 100%)}
.rc-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:20px;height:30px;background:#fff;border:0;border-radius:2px;box-shadow:0 0 0 3px var(--ink),0 0 0 5px #fff}
.rc-range::-moz-range-thumb{width:20px;height:30px;background:#fff;border:0;border-radius:2px;box-shadow:0 0 0 3px var(--ink),0 0 0 5px #fff}
.rc-range:focus-visible{outline:3px solid #36C9C0;outline-offset:8px}
.rc-logh{font-size:14px;color:#A9B8BC;margin-bottom:8px}
.rc-log{font-family:var(--rc-mono);font-size:13.5px;line-height:1.75;height:176px;overflow-y:auto;color:#A9B8BC;scrollbar-width:thin;scrollbar-color:#3A444B transparent}
.rc-log b{font-weight:500;color:#36C9C0;margin-right:6px}
.rc-log .now{color:#fff}

/* sections, laid out like a datasheet: sticky heading column */
.rc-sec{border-top:2px solid var(--ink);padding:72px 0}
.rc-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:32px}
@media (min-width:900px){.rc-grid{grid-template-columns:240px minmax(0,1fr);gap:72px}.rc-h{position:sticky;top:88px;align-self:start}}
.rc-h h2{font-family:var(--rc-display);font-weight:800;font-size:clamp(38px,4.4vw,56px);line-height:.92}
.rc-h h2::before{content:"";display:block;width:60px;height:10px;margin-bottom:16px;background:var(--haz);border:2px solid var(--ink)}
.rc-h p{margin-top:12px;color:var(--mute);font-size:15px;max-width:22ch}

/* overview */
.rc-lede{font-size:clamp(21px,2.3vw,28px);line-height:1.42;font-weight:500;max-width:32em}
.rc-spec{margin-top:44px;border-top:2px solid var(--ink)}
.rc-spec div{display:grid;grid-template-columns:140px 1fr;gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}
.rc-spec dt{color:var(--mute);font-size:15px}
.rc-spec dd{font-weight:700}

/* prototype viewer */
.rc-screen{position:relative;aspect-ratio:16/9;background:#0E1316;border:3px solid var(--ink);animation:rc-in .3s ease-out}
@keyframes rc-in{from{opacity:.2}to{opacity:1}}
.rc-screen video,.rc-screen img,.rc-screen iframe{display:block;width:100%;height:100%;object-fit:contain;background:#0E1316;border:0}
.rc-zoom{display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:zoom-in}
.rc-br{position:absolute;width:22px;height:22px;border:3px solid var(--red);pointer-events:none}
.rc-br.tl{top:12px;left:12px;border-right:0;border-bottom:0}
.rc-br.tr{top:12px;right:12px;border-left:0;border-bottom:0}
.rc-br.bl{bottom:12px;left:12px;border-right:0;border-top:0}
.rc-br.brr{bottom:12px;right:12px;border-left:0;border-top:0}
.rc-br.v.bl,.rc-br.v.brr{display:none}
.rc-cap{display:flex;justify-content:space-between;gap:16px;padding:12px 2px;font-size:15px;color:var(--mute)}
.rc-tabs{display:flex;flex-wrap:wrap;gap:8px}
.rc-tab{padding:10px 18px;border:2px solid var(--ink);background:transparent;font-weight:700;font-size:15px;cursor:pointer;transition:background .15s,color .15s}
.rc-tab:hover{background:rgba(20,24,28,.08)}
.rc-tab.on{background:var(--ink);color:#fff;box-shadow:inset 0 -5px 0 var(--red)}
.rc-ph{position:absolute;inset:0;display:grid;place-content:center;gap:6px;text-align:center;padding:20px;color:#B7C4C8;font-size:14px;background:repeating-linear-gradient(-45deg,#1A2126 0 16px,#20292F 16px 32px)}
.rc-ph strong{font-family:var(--rc-display);font-size:30px;font-weight:800;color:#fff}

/* problem and solution as two traces */
.rc-ps{display:grid;gap:56px}
@media (min-width:760px){.rc-ps{grid-template-columns:1fr 1fr;gap:64px}}
.rc-trace h3{font-family:var(--rc-display);font-weight:800;font-size:32px;line-height:1;margin-bottom:26px}
.rc-trace ul{position:relative;padding-left:34px}
.rc-trace ul::before{content:"";position:absolute;left:8px;top:8px;bottom:8px;width:3px}
.rc-trace.bad ul::before{background:var(--red)}
.rc-trace.good ul::before{background:var(--teal)}
.rc-trace li{position:relative;margin-bottom:24px;transition:transform .2s}
.rc-trace li:last-child{margin-bottom:0}
.rc-trace li::before{content:"";position:absolute;left:-34px;top:5px;width:19px;height:19px;border:3px solid;background:var(--ground);transition:background .2s}
.rc-trace.bad li::before{border-color:var(--red);transform:rotate(45deg) scale(.82)}
.rc-trace.good li::before{border-color:var(--teal);border-radius:50%}
.rc-trace.bad li:hover::before{background:var(--red)}
.rc-trace.good li:hover::before{background:var(--teal)}
.rc-trace li:hover{transform:translateX(4px)}

/* project circuit image */
.rc-board.rc-circuit-board{margin:0;padding:24px;background:#00747B;background-image:radial-gradient(rgba(255,255,255,.18) 1.5px,transparent 1.6px);background-size:22px 22px;border:3px solid var(--ink)}
.rc-circuit-image{display:block;width:100%;height:auto;max-height:720px;object-fit:contain;margin:0 auto;background:#fff}
.rc-circuit-caption{margin-top:16px;color:#fff;font-family:var(--rc-mono);font-size:13px;line-height:1.6;text-align:center}

/* end */
.rc-end{background:var(--red);color:#fff;padding-top:96px}
.rc-end-stat{font-family:var(--rc-display);font-weight:900;font-size:clamp(96px,23vw,320px);line-height:.8;letter-spacing:-.01em}
.rc-end-label{font-family:var(--rc-display);font-weight:700;font-size:clamp(24px,3.2vw,36px);margin:14px 0 30px}
.rc-end-text{max-width:42ch;font-size:20px;line-height:1.5;margin-bottom:36px}
.rc-end-actions{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:96px}
.rc-end .rc-btn.light{background:#fff;border-color:#fff;color:var(--red)}
.rc-end .rc-btn.light:hover{background:var(--ink);border-color:var(--ink);color:#fff}
.rc-end .rc-btn.outline{background:transparent;border-color:#fff;color:#fff}
.rc-end .rc-btn.outline:hover{background:#fff;color:var(--red)}
.rc-end :focus-visible{outline-color:#fff}
.rc-arm{position:relative;height:40px;background:var(--haz-l);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink)}
.rc-arm span{position:absolute;left:0;top:-3px;bottom:-3px;width:clamp(56px,9vw,120px);background:var(--ink)}

/* lightbox */
.rc-lb{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:64px 16px 24px;background:rgba(10,14,17,.94);animation:rc-in .18s ease-out}
.rc-lb img{max-width:min(1300px,94vw);max-height:84vh;object-fit:contain;border:3px solid #fff;background:#0E1316}
.rc-lb-close{position:absolute;top:14px;right:16px;padding:8px 14px;border:2px solid #fff;background:transparent;color:#fff;font-weight:700;cursor:pointer}
.rc-lb-close:hover{background:#fff;color:var(--ink)}
.rc-lb :focus-visible{outline-color:#fff}

@media (max-width:640px){
  .rc-in{padding:0 16px}
  .rc-spec div{grid-template-columns:1fr;gap:2px}
  .rc-board{padding:32px 14px}
}
@media (prefers-reduced-motion:reduce){
  .rc *,.rc *::before,.rc *::after{transition:none!important;animation:none!important}
}
`;