"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Bot, Code2, GitBranch, Palette, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import { projects, isPublished } from "@/data/projects";

/* ================================================================== */
/*  THEME  (follows the browser: light / dark)                         */
/*  Page background and base text color come from globals.css          */
/*  (--background / --foreground). Accent is orange #FF7A3D; in light  */
/*  mode, orange TEXT uses the darker #B8470F for contrast.            */
/* ================================================================== */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600;700&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

.sk{
  --bg:var(--background); --paper:#F7F8F4; --fg:var(--foreground);
  --muted:rgba(11,11,15,.72); --faint:rgba(11,11,15,.55);
  --line:rgba(11,11,15,.22); --accent:#FF7A3D; --accent-text:#B8470F; --on-accent:#0B0B0F;
  --ring:#2E6F5E;
  color:var(--fg);
  font-family:'Schibsted Grotesk',ui-sans-serif,system-ui,sans-serif;
}
@media (prefers-color-scheme: dark){
  .sk{
    --paper:#0E1A2A;
    --muted:rgba(240,247,255,.72); --faint:rgba(240,247,255,.55);
    --line:rgba(240,247,255,.2); --accent:#FF7A3D; --accent-text:#FF7A3D; --on-accent:#0B0B0F;
    --ring:#BFE3C8;
  }
}

.sk-display{font-family:'Familjen Grotesk',ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.04em;line-height:.98}
.sk-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.sk-fg{color:var(--fg)} .sk-muted{color:var(--muted)} .sk-faint{color:var(--faint)} .sk-accent{color:var(--accent-text)}
.sk-bdr{border-color:var(--line)}
.sk-line-bg{background:var(--line)}
.sk-accent-bg{background:var(--accent)}
.sk-paper{background:var(--paper)}
.sk-btn{background:var(--accent);color:var(--on-accent)}
.sk-btn:focus-visible,.sk-link:focus-visible,.sk-pill:focus-visible{outline:2px solid var(--fg);outline-offset:3px}

.sk-pill{background:var(--paper);border:1.5px solid var(--fg);color:var(--fg);box-shadow:3px 3px 0 var(--fg)}
.sk-pill[data-active="true"]{background:var(--accent);color:var(--on-accent)}

/* process band is always dark */
.sk-night{--bg:#050E1A;--fg:#E7EAE3;--muted:rgba(231,234,227,.72);--faint:rgba(231,234,227,.55);--line:rgba(231,234,227,.22);--accent-text:#FF7A3D;
  background:#050E1A;color:#E7EAE3}
/* Keep the original palette inside the skills section */
.sk-skills{--accent:#E8472B;--accent-text:#BF361B}
@media (prefers-color-scheme: dark){.sk-skills{--accent:#FF6A45;--accent-text:#FF6A45}}
/* cta band is always orange */
.sk-hot{--fg:#0B0B0F;--line:rgba(11,11,15,.35);background:#FF7A3D;color:#0B0B0F}
`;

/* ================================================================== */
/*  DATA  (from the CV)                                                */
/*  level: 1 Learning · 2 Working · 3 Strong · 4 Core                  */
/* ================================================================== */

const LEVEL_LABEL = ["", "Learning", "Working", "Strong", "Core"];

const layers = [
  {
    id: "design",
    name: "UI/UX Design",
    icon: Palette,
    blurb:
      "My main craft. I take a problem from research to a clickable prototype, and test it before it goes to development.",
    proof: "6 web and mobile apps designed in Figma during my NexGenix internship.",
    skills: [
      { name: "Figma", level: 4 },
      { name: "Wireframing", level: 4 },
      { name: "Prototyping", level: 4 },
      { name: "Responsive layouts", level: 4 },
      { name: "User research", level: 3 },
      { name: "Usability testing", level: 3 },
      { name: "Design systems", level: 3 },
    ],
  },
  {
    id: "motion",
    name: "Motion",
    icon: Sparkles,
    blurb:
      "Small movements that explain what changed on screen. I build them inside Figma so developers can see exactly what I mean.",
    proof: "Animated prototypes with Smart Animate and micro-interactions.",
    skills: [
      { name: "Micro-interactions", level: 3 },
      { name: "Smart Animate", level: 3 },
      { name: "Animated prototypes", level: 3 },
      { name: "Figma Motion", level: 2 },
      { name: "DaVinci Resolve (video)", level: 1 },
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    icon: Code2,
    blurb:
      "I build my own designs with AI-assisted coding, and I know enough to design things that are realistic to build.",
    proof: "This portfolio: Next.js, Tailwind CSS and Framer Motion.",
    skills: [
      { name: "React", level: 2 },
      { name: "Next.js", level: 2 },
      { name: "Tailwind CSS", level: 2 },
      { name: "Responsive development", level: 3 },
    ],
  },
  {
    id: "ai",
    name: "AI",
    icon: Bot,
    blurb:
      "AI is part of my daily workflow, and I have also worked on the AI features inside a product.",
    proof: "Prepared datasets and helped train the models behind NatureVerse.",
    skills: [
      { name: "AI-assisted coding", level: 3 },
      { name: "Claude, ChatGPT, Gemini", level: 3 },
      { name: "Dataset preparation", level: 2 },
      { name: "Designing AI features", level: 3 },
    ],
  },
  {
    id: "tools",
    name: "Workflow",
    icon: GitBranch,
    blurb:
      "The everyday tools that keep design and code in sync, from the first frame to the merged pull request.",
    proof: "Worked with the NexGenix dev team to turn designs into an MVP.",
    skills: [
      { name: "Git & GitHub", level: 3 },
      { name: "VS Code", level: 3 },
      { name: "Design handoff", level: 3 },
    ],
  },
];

const process = [
  ["Research", "Talk to users and find the real problem."],
  ["Wireframe", "Sketch structure and flow before any colour."],
  ["Prototype", "Make it clickable and add motion."],
  ["Test", "Check it with people, including A/B tests."],
  ["Hand off", "Work with developers until it ships."],
];

const rad = (d: number) => (d * Math.PI) / 180;

/* ================================================================== */
/*  HERO: click any part of the screen to inspect it                   */
/*  Shows the design spec and the code for that part, like a dev mode  */
/* ================================================================== */

const parts = [
  {
    id: "title",
    name: "Title",
    spec: [
      ["Font", "Familjen Grotesk"],
      ["Size", "24 / 600"],
      ["Fill", "Ink"],
    ],
    code: `<h1 className="text-2xl font-semibold">
  Soil report
</h1>`,
  },
  {
    id: "bars",
    name: "Nutrient bars",
    spec: [
      ["Height", "12"],
      ["Radius", "Full"],
      ["Gap", "12"],
    ],
    code: `<Bar label="N" value={72}
  className="h-3 rounded-full" />`,
  },
  {
    id: "result",
    name: "Result card",
    spec: [
      ["Fill", "Orange"],
      ["Radius", "16"],
      ["Padding", "20"],
    ],
    code: `<Result crop="Maize"
  className="rounded-2xl bg-accent p-5" />`,
  },
  {
    id: "button",
    name: "Button",
    spec: [
      ["Height", "44"],
      ["Stroke", "2 Ink"],
      ["Radius", "12"],
    ],
    code: `<Button variant="outline"
  className="h-11 rounded-xl border-2">
  Scan a leaf
</Button>`,
  },
];

function Handles() {
  const h = "absolute h-2.5 w-2.5 border-2 bg-[color:var(--paper)] border-[color:var(--accent)]";
  return (
    <>
      <span aria-hidden className={`${h} -left-1.5 -top-1.5`} />
      <span aria-hidden className={`${h} -right-1.5 -top-1.5`} />
      <span aria-hidden className={`${h} -bottom-1.5 -left-1.5`} />
      <span aria-hidden className={`${h} -bottom-1.5 -right-1.5`} />
    </>
  );
}

function Inspector() {
  const reduce = useReducedMotion();
  const [sel, setSel] = useState(0);
  const touched = useRef(false);

  // one intro: the selection walks through the parts once, then stops
  useEffect(() => {
    if (reduce) return;
    const timers = [1, 2, 3, 0].map((n, k) =>
      setTimeout(() => {
        if (!touched.current) setSel(n);
      }, 1400 * (k + 1)),
    );
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  const pick = (i: number) => {
    touched.current = true;
    setSel(i);
  };

  const wrap = (i: number) =>
    `relative block w-full text-left outline-none transition-[outline-color] ${
      sel === i ? "outline outline-2 outline-offset-4 outline-[color:var(--accent)]" : "hover:outline hover:outline-1 hover:outline-offset-4 hover:outline-[color:var(--line)]"
    } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--fg)]`;

  const p = parts[sel];

  return (
    <div className="mx-auto w-full max-w-130">
      {/* the screen */}
      <div
        className="sk-paper flex flex-col gap-7 rounded-xl border-2 p-7 sm:p-8"
        style={{ borderColor: "var(--fg)", boxShadow: "8px 8px 0 var(--fg)" }}
      >
        <button type="button" className={wrap(0)} onClick={() => pick(0)} onPointerEnter={() => pick(0)} aria-pressed={sel === 0}>
          <span className="sk-display block text-2xl font-semibold">Soil report</span>
          {sel === 0 && <Handles />}
        </button>

        <button type="button" className={wrap(1)} onClick={() => pick(1)} onPointerEnter={() => pick(1)} aria-pressed={sel === 1}>
          <span className="block space-y-3">
            {(
              [
                ["N", 72],
                ["P", 38],
                ["K", 55],
              ] as const
            ).map(([k, v]) => (
              <span key={k} className="flex items-center gap-3">
                <span className="sk-mono w-4 text-sm">{k}</span>
                <span className="h-3 flex-1 rounded-full sk-line-bg">
                  <span className="block h-3 rounded-full" style={{ width: `${v}%`, background: "var(--ring)" }} />
                </span>
                <span className="sk-mono w-9 text-right text-xs sk-muted">{v}%</span>
              </span>
            ))}
          </span>
          {sel === 1 && <Handles />}
        </button>

        <button type="button" className={wrap(2)} onClick={() => pick(2)} onPointerEnter={() => pick(2)} aria-pressed={sel === 2}>
          <span className="sk-accent-bg block rounded-2xl p-5" style={{ color: "#0B0B0F" }}>
            <span className="block text-sm font-medium">Best crop for this soil</span>
            <span className="sk-display mt-1 block text-4xl font-bold">Maize</span>
            <span className="mt-2 block text-sm">Add phosphorus before sowing.</span>
          </span>
          {sel === 2 && <Handles />}
        </button>

        <button type="button" className={wrap(3)} onClick={() => pick(3)} onPointerEnter={() => pick(3)} aria-pressed={sel === 3}>
          <span className="block rounded-xl border-2 py-3 text-center text-sm font-semibold" style={{ borderColor: "var(--fg)" }}>
            Scan a leaf
          </span>
          {sel === 3 && <Handles />}
        </button>
      </div>

      {/* the inspector: design on the left, code on the right */}
      <div
        className="mt-6 grid overflow-hidden rounded-xl border-2 sm:grid-cols-[170px_1fr]"
        style={{ borderColor: "var(--fg)" }}
        aria-live="polite"
      >
        <div className="sk-paper p-4">
          <p className="text-sm font-semibold">{p.name}</p>
          <dl className="mt-3 space-y-1.5 text-xs">
            {p.spec.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="sk-faint">{k}</dt>
                <dd className="sk-mono sk-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <pre
          key={p.id}
          className="sk-mono min-h-27.5 overflow-x-auto p-4 text-[11.5px] leading-6"
          style={{ background: "#101512", color: "#BFE3C8" }}
        >
          {p.code}
        </pre>
      </div>

      <p className="mt-5 text-sm sk-faint">Point at any part of the screen. The spec and the code for it appear below.</p>
    </div>
  );
}

/* ================================================================== */
/*  PLANET: a complete ringed planet in SVG (bands, shading, ring      */
/*  passing behind and in front of the sphere)                         */
/* ================================================================== */

function Planet({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden>
      <defs>
        <clipPath id="sk-sphere">
          <circle cx="150" cy="150" r="62" />
        </clipPath>
        <radialGradient id="sk-shade" cx="0.3" cy="0.28" r="0.9">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.42" />
        </radialGradient>
      </defs>

      <g transform="rotate(-16 150 150)">
        {/* ring, back half */}
        <path d="M32 150 A118 30 0 0 1 268 150" fill="none" stroke="var(--ring)" strokeWidth="12" />
        <path d="M56 150 A94 23 0 0 1 244 150" fill="none" stroke="var(--ring)" strokeWidth="4" />
      </g>

      {/* sphere */}
      <g clipPath="url(#sk-sphere)">
        <rect x="80" y="80" width="140" height="140" fill="#E8472B" />
        <rect x="80" y="112" width="140" height="14" fill="#F2A65A" />
        <rect x="80" y="134" width="140" height="22" fill="#BF361B" />
        <rect x="80" y="162" width="140" height="10" fill="#F2A65A" />
        <rect x="80" y="180" width="140" height="18" fill="#C93F24" />
        <circle cx="150" cy="150" r="62" fill="url(#sk-shade)" />
      </g>
      <circle cx="150" cy="150" r="62" fill="none" stroke="var(--fg)" strokeWidth="2" />

      <g transform="rotate(-16 150 150)">
        {/* ring, front half (over the sphere) */}
        <path d="M32 150 A118 30 0 0 0 268 150" fill="none" stroke="var(--ring)" strokeWidth="12" />
        <path d="M56 150 A94 23 0 0 0 244 150" fill="none" stroke="var(--ring)" strokeWidth="4" />
      </g>
    </svg>
  );
}

/* ================================================================== */
/*  ORBIT: skill groups as pills around the planet                     */
/* ================================================================== */

function LevelBar({ level, delay }: { level: number; delay: number }) {
  return (
    <div className="flex items-center gap-3" role="img" aria-label={`${LEVEL_LABEL[level]} level`}>
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((n) => (
          <motion.span
            key={n}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: delay + n * 0.04, duration: 0.3 }}
            style={{ originX: 0, background: n <= level ? "var(--fg)" : "var(--line)" }}
            className="h-2 w-6 sm:w-8"
          />
        ))}
      </div>
      <span className="w-16 text-xs sk-muted">{LEVEL_LABEL[level]}</span>
    </div>
  );
}

function OrbitItem({
  i,
  angle,
  rx,
  ry,
  active,
  onSelect,
}: {
  i: number;
  angle: MotionValue<number>;
  rx: number;
  ry: number;
  active: boolean;
  onSelect: () => void;
}) {
  const layer = layers[i];
  const Icon = layer.icon;
  const step = 360 / layers.length;

  const x = useTransform(angle, (a: number) => Math.cos(rad(a + i * step)) * rx);
  const y = useTransform(angle, (a: number) => Math.sin(rad(a + i * step)) * ry);
  const depth = useTransform(angle, (a: number) => (Math.sin(rad(a + i * step)) + 1) / 2);
  const scale = useTransform(depth, (d: number) => 0.78 + 0.32 * d);
  const zIndex = useTransform(depth, (d: number) => Math.round(d * 10) + 1);

  return (
    <div className="absolute left-1/2 top-1/2 h-0 w-0">
      <motion.button
        type="button"
        onClick={onSelect}
        data-active={active}
        aria-pressed={active}
        style={{ x, y, scale, zIndex }}
        className="sk-pill absolute -ml-15.5 -mt-6 flex h-12 w-31 items-center justify-center gap-2 rounded-full text-xs font-semibold sm:-ml-18.5 sm:w-37 sm:text-sm"
      >
        <Icon size={15} />
        {layer.name}
      </motion.button>
    </div>
  );
}

function Galaxy() {
  const reduce = useReducedMotion();
  const angle = useMotionValue(90); // item at 90° sits at the front
  const [active, setActive] = useState(0);
  const [w, setW] = useState(1024);

  useEffect(() => {
    const f = () => setW(window.innerWidth);
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const rx = Math.max(120, Math.min(330, w * 0.33));
  const ry = rx * 0.3;
  const step = 360 / layers.length;

  const select = (i: number) => {
    setActive(i);
    const base = 90 - i * step;
    const k = Math.round((angle.get() - base) / 360);
    animate(angle, base + k * 360, {
      duration: reduce ? 0 : 1.1,
      ease: [0.22, 1, 0.36, 1],
    });
  };

  const layer = layers[active];
  const Icon = layer.icon;

  return (
    <div>
      <div className="relative mx-auto w-full max-w-4xl" style={{ height: ry * 2 + 230 }}>
        {/* orbit path */}
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 sk-bdr"
          style={{ width: rx * 2, height: ry * 2 }}
        />

        {/* planet */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Planet className="h-57.5 w-57.5 sm:h-75 sm:w-75" />
        </div>

        {layers.map((l, i) => (
          <OrbitItem
            key={l.id}
            i={i}
            angle={angle}
            rx={rx}
            ry={ry}
            active={i === active}
            onSelect={() => select(i)}
          />
        ))}
      </div>

      {/* detail */}
      <div
        className="sk-paper mx-auto mt-4 max-w-4xl rounded-xl border-2 p-6 sm:p-8"
        style={{ borderColor: "var(--fg)" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={layer.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid gap-8 md:grid-cols-[1fr_1.15fr]"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="sk-accent-bg flex h-10 w-10 items-center justify-center rounded-lg" style={{ color: "#0B0B0F" }}>
                  <Icon size={18} />
                </span>
                <h3 className="sk-display text-2xl font-semibold">{layer.name}</h3>
              </div>
              <p className="mt-4 text-sm leading-7 sk-muted">{layer.blurb}</p>
              <p className="mt-5 text-sm leading-6 sk-fg">{layer.proof}</p>
            </div>

            <ul className="divide-y border-y sk-bdr [&>li]:border-(--line)">
              {layer.skills.map((s, i) => (
                <li
                  key={s.name}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-sm">{s.name}</span>
                  <LevelBar level={s.level} delay={i * 0.05} />
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PROCESS: scroll fills the line and lights each step                */
/* ================================================================== */

function Step({
  i,
  n,
  title,
  text,
  progress,
  reduce,
}: {
  i: number;
  n: number;
  title: string;
  text: string;
  progress: MotionValue<number>;
  reduce: boolean | null;
}) {
  const o = useTransform(progress, [i / n - 0.1, i / n + 0.04], [0.3, 1]);
  return (
    <motion.li
      style={{ opacity: reduce ? 1 : o }}
      className="grid gap-2 py-8 md:grid-cols-[1.2fr_1fr] md:items-baseline md:gap-10"
    >
      <h3 className="sk-display text-5xl font-semibold sm:text-7xl">{title}</h3>
      <p className="max-w-sm text-base leading-7 sk-muted">{text}</p>
    </motion.li>
  );
}

function Process() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 55%"] });

  return (
    <div className="relative pl-8 sm:pl-12">
      <span aria-hidden className="absolute bottom-0 left-0 top-0 w-0.5 sk-line-bg" />
      <motion.span
        aria-hidden
        style={{ scaleY: reduce ? 1 : scrollYProgress, originY: 0, background: "#FF7A3D" }}
        className="absolute bottom-0 left-0 top-0 w-0.5"
      />
      <ol ref={ref} className="divide-y sk-bdr">
        {process.map(([title, text], i) => (
          <Step key={title} i={i} n={process.length} title={title} text={text} progress={scrollYProgress} reduce={reduce} />
        ))}
      </ol>
    </div>
  );
}

/* ================================================================== */
/*  PAGE                                                               */
/* ================================================================== */

export default function SkillsPage() {
  const published = projects.filter(isPublished);
  const featured = published.filter((p) => p.featured).slice(0, 3);
  return (
    <main className="sk min-h-screen overflow-hidden">
      <style>{THEME_CSS}</style>
      <Navbar />

      {/* HERO: split view */}
      <section>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-[1fr_520px] lg:gap-16 lg:px-8 lg:pb-28 lg:pt-36">
          <div>
            <h1 className="sk-display text-6xl font-bold sm:text-8xl">
              I design it.
              <br />
              I can also build it.
            </h1>
            <p className="mt-8 max-w-md text-lg leading-8 sk-muted">
              I&apos;m a UI/UX designer who can also code. Every screen I design is
              something I know how to build, and that shows in the details.
            </p>
          </div>

          <Inspector />
        </div>
      </section>

      {/* SKILLS: planet */}
      <section className="sk-skills border-y-2" style={{ borderColor: "var(--fg)" }}>
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="max-w-xl">
            <h2 className="sk-display text-4xl font-bold sm:text-6xl">What I use, and how well.</h2>
            <p className="mt-5 max-w-md text-base leading-7 sk-muted">
              Choose a group around the planet to see its skills. Each one has my own
              rating: Learning, Working, Strong or Core. Frontend is AI-assisted, and I
              say so.
            </p>
          </div>

          <div className="mt-8">
            <Galaxy />
          </div>
        </div>
      </section>

      {/* PROJECTS: case rows */}
      <section>
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">
            Selected projects, and what I did in each.
          </h2>

          <div className="mt-14 border-t-2" style={{ borderColor: "var(--fg)" }}>
            {featured.map((f) => (
              <article
                key={f.id}
                className="grid gap-6 border-b py-10 sk-bdr md:grid-cols-[230px_1fr_1fr] md:gap-10"
              >
                <div>
                  {f.stat && <p className="sk-display sk-accent text-5xl font-bold md:text-6xl">{f.stat}</p>}
                  {f.statLabel && <p className="mt-3 max-w-50 text-sm leading-5 sk-muted">{f.statLabel}</p>}
                </div>

                <div>
                  <p className="text-sm sk-faint">{f.category}</p>
                  <h3 className="sk-display mt-2 text-3xl font-semibold">
                    <Link href={`/projects/${f.id}`} className="sk-link underline-offset-4 hover:underline">
                      {f.title}
                    </Link>
                  </h3>
                </div>

                <div>
                  <p className="text-base leading-7 sk-muted">{f.overview}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {f.technologies.map((t) => (
                      <li key={t} className="rounded-md border px-2.5 py-1 text-xs sk-bdr sk-fg">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm sk-muted">
              Showing {featured.length} of {published.length} projects.
            </p>
            <Link
              href="/projects"
              className="sk-link group inline-flex items-center gap-2 rounded-lg border-2 px-5 py-3 text-sm font-semibold"
              style={{ borderColor: "var(--fg)" }}
            >
              See all {published.length} projects
              <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROCESS: dark band */}
      <section className="sk-night">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-2xl text-4xl font-bold sm:text-6xl">
            How I take a project from idea to shipped.
          </h2>
          <div className="mt-14">
            <Process />
          </div>
        </div>
      </section>

      {/* CTA: orange band */}
      <section className="sk-hot">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-3xl text-5xl font-bold sm:text-7xl">
            Look through the projects.
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8">
            Every skill above is used somewhere in them.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/projects"
              className="sk-link group inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: "#0B0B0F", color: "#F0F7FF" }}
            >
              View projects
              <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href="/contact"
              className="sk-link inline-flex items-center justify-center rounded-lg border-2 px-6 py-3.5 text-sm font-semibold"
              style={{ borderColor: "#0B0B0F" }}
            >
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}