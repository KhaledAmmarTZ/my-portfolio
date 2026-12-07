"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type Skill = { id: string; name: string; description: string; icon: ReactNode };

export type SkillsProps = {
  /** "system" follows the OS, or an ancestor with class="dark". */
  theme?: "system" | "light" | "dark";
  className?: string;
};

/* -------------------------------------------------------------------------- */
/* Icons (unchanged)                                                          */
/* -------------------------------------------------------------------------- */

const icons: Record<string, ReactNode> = {
  figma: (
    <svg viewBox="0 0 38 57" aria-hidden="true">
      <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
      <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
      <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
      <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
      <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
    </svg>
  ),
  motion: (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#4C8DFF" strokeWidth="2.6">
      <rect x="2.5" y="2.5" width="27" height="27" rx="5" />
      <rect x="9" y="11" width="5" height="10" rx="2" />
      <rect x="16.5" y="8" width="7" height="16" rx="2.5" />
    </svg>
  ),
  davinci: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <ellipse cx="16" cy="9" rx="5.2" ry="7.6" fill="#FD3144" />
      <ellipse cx="16" cy="9" rx="5.2" ry="7.6" fill="#F2C94C" transform="rotate(120 16 17)" />
      <ellipse cx="16" cy="9" rx="5.2" ry="7.6" fill="#389CDA" transform="rotate(240 16 17)" />
    </svg>
  ),
  html: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#E34F26" d="M4 2h24l-2.2 25L16 30 6.2 27z" />
      <text x="16" y="21" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">5</text>
    </svg>
  ),
  css: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#7A44B8" d="M4 2h24l-2.2 25L16 30 6.2 27z" />
      <text x="16" y="21" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">3</text>
    </svg>
  ),
  node: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#5FA04E" d="M16 1.5 29 9v14l-13 7.5L3 23V9z" />
      <text x="16" y="20" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">JS</text>
    </svg>
  ),
  laravel: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#FF2D20" />
      <path d="M11.5 8.5v14h9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  next: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="currentColor" />
      <path d="M12.5 10.5v11M12.5 10.5l8.5 11M20.5 10.5v6" fill="none" strokeWidth="2" strokeLinecap="round" style={{ stroke: "var(--sk-bg)" }} />
    </svg>
  ),
  framer: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M5 1h14v7h-7zM5 8h7l7 7H5zM5 15h7v7z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  ),
  git: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <g transform="rotate(45 16 16)"><rect x="5" y="5" width="22" height="22" rx="3.5" fill="#F34F29" /></g>
      <path d="M13 9.5v12M13 13.5l6 3.5" fill="none" stroke="#fff" strokeWidth="2" />
      <g fill="#fff"><circle cx="13" cy="9.5" r="2.2" /><circle cx="13" cy="21.5" r="2.2" /><circle cx="19" cy="17" r="2.2" /></g>
    </svg>
  ),
  vscode: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#007ACC" d="M22.5 2 12 11.6 6.4 7.4 3.5 8.8v14.4l2.9 1.4 5.6-4.2L22.5 30 28.5 27V5z" />
      <path fill="#fff" fillOpacity=".9" d="M22.5 9.5v13L15 16z" />
    </svg>
  ),
  php: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <ellipse cx="16" cy="16" rx="15" ry="9" fill="#777BB4" />
      <text x="16" y="19.6" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fff" fontFamily="Inter, system-ui, sans-serif">php</text>
    </svg>
  ),
  make: (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="#7C3AED" d="M16 2l3.4 9.6L29 15l-9.6 3.4L16 28l-3.4-9.6L3 15l9.6-3.4z" />
      <circle cx="26" cy="5.5" r="2.5" fill="#7C3AED" />
    </svg>
  ),
};

/* -------------------------------------------------------------------------- */
/* Data                                                                        */
/* -------------------------------------------------------------------------- */

const SKILLS: Skill[] = (
  [
    ["figma", "Figma", "UI/UX design, prototyping, and collaboration.", "figma"],
    ["figma-motion", "Figma Motion", "Animation and motion design for interactive UI flows.", "motion"],
    ["davinci", "DaVinci Resolve", "Video editing, color grading, and motion graphics.", "davinci"],
    ["html", "HTML", "Semantic structure, accessibility, and web foundations.", "html"],
    ["css", "CSS", "Layout, typography, and responsive visual styling.", "css"],
    ["node", "Node.js", "Server-side runtime for scalable backend applications.", "node"],
    ["laravel", "Laravel", "PHP framework for robust, maintainable backend systems.", "laravel"],
    ["next", "Next.js", "React-based framework for fast, SEO-friendly web apps.", "next"],
    ["framer", "Framer", "Interactive design, prototyping, and motion.", "framer"],
    ["github", "GitHub", "Version control, collaboration, and code hosting.", "github"],
    ["git", "Git", "Distributed version control and source management.", "git"],
    ["vscode", "VS Code", "Code editor for development, debugging, and extensions.", "vscode"],
    ["php", "PHP", "Server-side scripting for dynamic web applications.", "php"],
    ["figma-make", "Figma Make", "Prompt-driven design and interactive prototypes.", "make"],
  ] as const
).map(([id, name, description, icon]) => ({ id, name, description, icon: icons[icon] }));

const byId = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

/* What shows when a tool is zoomed: a short story plus three things it is used for. */
const INFO: Record<string, { story: string; uses: [string, string][] }> = {
  figma: { story: "Where every screen starts. Systems, components and flows get shaped here before any code is written.", uses: [["Auto layout", "Frames that resize like real CSS."], ["Components", "One source for every button and card."], ["Prototypes", "Clickable flows to test early."]] },
  "figma-motion": { story: "Where static screens learn to move, so transitions explain what just happened.", uses: [["Easing", "Curves that feel physical."], ["Transitions", "Continuity from screen to screen."], ["Micro-motion", "Feedback on every tap."]] },
  davinci: { story: "Cuts, colour and sound for video that sits beside the interface and carries the story.", uses: [["Editing", "Pacing and structure."], ["Colour grading", "One look across every shot."], ["Motion graphics", "Titles and animated overlays."]] },
  html: { story: "The skeleton of every page. Meaning comes first, so browsers, search and screen readers agree on what things are.", uses: [["Semantics", "Elements that describe themselves."], ["Accessibility", "Usable without a mouse."], ["Forms", "Inputs that validate and guide."]] },
  css: { story: "How a page looks and adapts, from fluid type to grids that rearrange on any screen.", uses: [["Grid and flex", "Layouts that rearrange cleanly."], ["Fluid type", "Sizes that scale with the screen."], ["Custom properties", "Themes from a few variables."]] },
  node: { story: "JavaScript on the server, for APIs and tooling that share a language with the front end.", uses: [["APIs", "Endpoints the interface talks to."], ["Tooling", "Build scripts and automation."], ["Real time", "Live updates over sockets."]] },
  laravel: { story: "A full PHP framework for apps that need accounts, data and structure from day one.", uses: [["Eloquent", "Models that read like sentences."], ["Auth", "Sign-in and permissions built in."], ["Queues", "Heavy work kept off the request."]] },
  next: { story: "React with routing, rendering and performance handled, so pages load fast and get found.", uses: [["App Router", "Layouts and nested routes."], ["Server rendering", "HTML ready on arrival."], ["Image and font", "Optimised by default."]] },
  framer: { story: "Design that ships as a live site, with motion and interaction built right into the canvas.", uses: [["Live sites", "Publish straight from the canvas."], ["Interactions", "Hover, scroll and gesture effects."], ["CMS", "Editable content, no code."]] },
  github: { story: "Where the code lives and gets reviewed, with every change tracked and discussed.", uses: [["Pull requests", "Changes reviewed before merging."], ["Actions", "Tests and deploys on every push."], ["Issues", "Work tracked in the open."]] },
  git: { story: "A full history of every change, so nothing is lost and any idea can be tried on a branch.", uses: [["Branches", "Try ideas safely."], ["Commits", "Small, named steps."], ["Rebase", "A clean, readable history."]] },
  vscode: { story: "The editor where it all comes together, shaped by extensions, snippets and a fast debugger.", uses: [["Extensions", "Tools tuned to the stack."], ["Debugger", "Step through instead of guessing."], ["Snippets", "Repeated code in one keystroke."]] },
  php: { story: "The language behind a large share of the web, still a solid choice for dynamic, data-driven sites.", uses: [["Server logic", "Pages built per request."], ["Databases", "Queries, models, migrations."], ["Composer", "Packages managed cleanly."]] },
  "figma-make": { story: "Describe an idea in words and get a working prototype to react to within minutes.", uses: [["Prompt to UI", "Text in, interface out."], ["Fast drafts", "Test ideas before polishing."], ["Iteration", "Refine by conversation."]] },
};

/* Each layer is an orbit. Inner orbits are closer to what people see, and they move faster. */
const LAYERS = [
  { id: "design", name: "Design", note: "What people see and touch.", ids: ["figma", "framer", "figma-make"] },
  { id: "motion", name: "Motion", note: "How it moves and tells the story.", ids: ["figma-motion", "davinci"] },
  { id: "frontend", name: "Frontend", note: "Where the interface comes to life.", ids: ["html", "css", "next", "vscode"] },
  { id: "backend", name: "Backend", note: "The logic running behind the screen.", ids: ["node", "laravel", "php"] },
  { id: "workflow", name: "Workflow", note: "How the work stays organised and shipped.", ids: ["git", "github"] },
];

const TOOLS = LAYERS.flatMap((layer, l) =>
  layer.ids.map((id, j) => ({ ...byId[id], layer, l, th0: (j / layer.ids.length) * Math.PI * 2 + l * 1.3 + 0.4 }))
);

/* The scene is drawn in a 1000 x 720 space and scaled to the stage. */
const VW = 1000;
const VH = 640;
const A = (l: number) => 230 + l * 57.5; // orbit half-width
const B = (l: number) => A(l) * 0.54; // orbit half-height (the tilt)
const SPEED = [1.2, 1, 0.8, 0.6, 0.4];
const DOCK = 3.2; // how far a chosen tool is enlarged
const DOCK_Y = 250; // where it hovers, above the info text
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* A fixed scatter of faint stars, generated once so server and client agree. */
const STARS = (() => {
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 44 }, () => ({ x: r() * VW, y: r() * VH, r: 0.7 + r() * 1.5, o: 0.18 + r() * 0.4 }));
})();

/* Extra stars like the footer: some twinkle, a few are orange sparkles. */
const rand = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};

const TWINKLES = (() => {
  const r = rand(19);
  return Array.from({ length: 14 }, () => ({
    x: r() * VW,
    y: r() * VH,
    r: 1 + r() * 1.2,
    d: -r() * 6,
    t: 2.4 + r() * 3,
  }));
})();

const SPARKS = [
  { x: 90, y: 70, s: 0.9, d: 0 },
  { x: 880, y: 110, s: 0.7, d: -1.2 },
  { x: 130, y: 520, s: 0.8, d: -2.1 },
  { x: 930, y: 480, s: 0.6, d: -0.6 },
  { x: 520, y: 40, s: 0.7, d: -2.7 },
];

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const DARK_TOKENS = `
  --sk-bg: #010A16; --sk-card: #010A16; --sk-card-hover: #252c36; --sk-ink: #f0f2f5;
  --sk-muted: #a9b1bd; --sk-line: #3a424e; --sk-accent: #FF7A3D;
`;

const CSS = `
.sk {
  --sk-bg: #FBF8F2; --sk-card: #e9e7e2; --sk-card-hover: #dfdcd5; --sk-ink: #000000;
  --sk-muted: #55514a; --sk-line: #a9a9a9; --sk-accent: #FF7A3D;
  --sk-gold-ink: color-mix(in srgb, #FF7A3D 62%, var(--sk-ink));
  box-sizing: border-box;
  width: 100%;
  max-width: none;
  margin-left: 0;
  margin-right: 0;
  overflow-x: clip;
  padding: clamp(48px, 7vw, 96px) clamp(16px, 3vw, 40px);
  background: var(--sk-bg); color: var(--sk-ink);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.sk *, .sk *::before, .sk *::after { box-sizing: border-box; }
@media (prefers-color-scheme: dark) { .sk[data-theme="system"] { ${DARK_TOKENS} } }
.dark .sk[data-theme="system"], .sk[data-theme="dark"] { ${DARK_TOKENS} }
.sk button { font: inherit; color: inherit; }
.sk button:focus-visible { outline: 2px solid var(--sk-accent); outline-offset: 3px; }
.sk-in {
  width: 100%;
  max-width: none;
  margin: 0 auto;
}

.sk-header { max-width: 700px; text-align: left; }
.sk-eyebrow { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 18px; color: var(--sk-gold-ink); font-size: 12px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
.sk-eyebrow::before { content: ""; width: 24px; height: 1px; background: currentColor; }
.sk-heading { margin: 0; font-size: clamp(2.2rem, 5vw, 4rem); line-height: 1.05; letter-spacing: -.055em; font-weight: 650; }
.sk-heading span { color: var(--sk-gold-ink); }
.sk-intro { max-width: 620px; margin: 20px 0 0; color: var(--sk-muted); font-size: 16px; line-height: 1.8; }

/* the orbital system */
.sk-stage { position: relative; width: 100%; aspect-ratio: ${VW} / ${VH}; margin-top: clamp(16px, 3vw, 40px); cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.sk-svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.sk-star { fill: var(--sk-ink); }
.sk-twinkle { fill: var(--sk-ink); opacity: .7; animation: sk-twinkle var(--t) ease-in-out var(--d) infinite; }
.sk-spark { fill: var(--sk-accent); transform-box: fill-box; transform-origin: center; animation: sk-spark 3.4s ease-in-out var(--d) infinite; }
.sk-shoot { opacity: 0; animation: sk-shoot 11s linear 3s infinite; }
@keyframes sk-twinkle { 0%, 100% { opacity: .15; } 50% { opacity: 1; } }
@keyframes sk-spark { 0%, 100% { scale: .6; opacity: .4; } 50% { scale: 1; opacity: 1; } }
@keyframes sk-shoot {
  0%   { translate: 0 0; opacity: 0; }
  2%   { opacity: 1; }
  9%   { translate: -360px 120px; opacity: 0; }
  100% { translate: -360px 120px; opacity: 0; }
}
.sk-ring { fill: none; stroke: var(--sk-line); stroke-width: 1.3px; stroke-dasharray: 2 8; stroke-linecap: round; transition: stroke .35s, stroke-width .35s, opacity .6s; }
.sk-stage[data-docked="true"] .sk-ring { opacity: .22; }
.sk-ring[data-s="hot"] { stroke: var(--sk-accent); }
.sk-ring[data-s="sel"] { stroke: var(--sk-accent); stroke-dasharray: none; stroke-width: 2px; }

.sk-core { position: absolute; left: 50%; top: 50%; width: 19%; aspect-ratio: 1; translate: -50% -50%; border: 1.5px dashed var(--sk-accent); border-radius: 50%; pointer-events: none; animation: sk-turn 50s linear infinite; transition: opacity .5s; }
.sk-stage[data-docked="true"] .sk-core { opacity: 0; }
.sk-ping { position: absolute; left: 50%; top: 39.06%; width: 14%; aspect-ratio: 1; translate: -50% -50%; border: 2px solid var(--sk-accent); border-radius: 50%; pointer-events: none; animation: sk-ping 1.2s cubic-bezier(.1, .7, .2, 1) forwards; }
.sk-logo { position: absolute; left: 50.6%; top: 50%; width: 14%; aspect-ratio: 1; translate: -50% -50%; object-fit: contain; pointer-events: none; transition: opacity .5s, scale .7s cubic-bezier(.2, .8, .2, 1); }
.sk-stage[data-docked="true"] .sk-logo { opacity: 0; scale: .55; }
.sk-info { position: absolute; left: 50%; top: 62%; z-index: 700; width: min(500px, 90%); translate: -50% 0; text-align: center; pointer-events: none; text-shadow: 0 0 14px var(--sk-bg), 0 0 4px var(--sk-bg); }
.sk-info h3 { margin: 0; font-size: clamp(1.7rem, 3vw, 2.4rem); font-weight: 650; letter-spacing: -.045em; line-height: 1.05; }
.sk-info p { margin: 10px auto 0; max-width: 38ch; color: var(--sk-muted); font-size: 17px; line-height: 1.6; }
.sk-orb { position: absolute; left: 50%; top: 39%; z-index: 700; width: 0; height: 0; pointer-events: none; --dr: 100px; }
.sk-call { position: absolute; width: clamp(108px, 17vw, 200px); text-shadow: 0 0 12px var(--sk-bg), 0 0 4px var(--sk-bg); animation: sk-call-in .6s cubic-bezier(.2, .8, .2, 1) backwards, sk-bob 5s ease-in-out infinite alternate; }
.sk-call b { display: block; font-size: 15px; font-weight: 650; letter-spacing: -.02em; }
.sk-call span { display: block; margin-top: 3px; color: var(--sk-muted); font-size: 13px; line-height: 1.4; }
.sk-call::after { content: ""; position: absolute; top: .8em; height: 1px; width: calc(var(--dr) * .18); background: var(--sk-accent); }
.sk-call[data-i="0"], .sk-call[data-i="2"] { right: calc(var(--dr) * 1.25); text-align: right; }
.sk-call[data-i="0"]::after, .sk-call[data-i="2"]::after { right: calc(var(--dr) * -.22); }
.sk-call[data-i="1"] { left: calc(var(--dr) * 1.3); }
.sk-call[data-i="1"]::after { left: calc(var(--dr) * -.22); }
.sk-call[data-i="0"] { top: calc(var(--dr) * -.85); }
.sk-call[data-i="1"] { top: calc(var(--dr) * -.3); }
.sk-call[data-i="2"] { top: calc(var(--dr) * .3); }
@keyframes sk-call-in { from { opacity: 0; transform: translateY(14px) scale(.95); } }
@keyframes sk-bob { from { translate: 0 -3px; } to { translate: 0 4px; } }
@keyframes sk-turn { to { rotate: 360deg; } }
@keyframes sk-ping { from { scale: .5; opacity: .9; } to { scale: 3.4; opacity: 0; } }

.sk-bd { position: absolute; left: 0; top: 0; display: grid; place-items: center; width: 64px; height: 64px; padding: 0; border: 1px solid var(--sk-line); border-radius: 50%; background: var(--sk-card); color: var(--sk-ink); cursor: pointer; opacity: 0; will-change: transform, opacity; transition: border-color .3s, box-shadow .4s; }
.sk-bd[aria-pressed="true"] { border-color: var(--sk-accent); box-shadow: 0 0 0 8px color-mix(in srgb, var(--sk-accent) 16%, transparent), 0 0 70px color-mix(in srgb, var(--sk-accent) 38%, transparent); }
.sk-ic { display: block; width: 50%; height: 50%; pointer-events: none; }
.sk-ic svg { display: block; width: 100%; height: 100%; overflow: visible; }
.sk-hint { margin: 10px 0 0; color: var(--sk-muted); font-size: 14px; }

/* controls */
.sk-foot { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px 48px; margin-top: 28px; align-items: start; }
.sk-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.sk-chip { padding: 9px 16px; border: 1px solid var(--sk-line); border-radius: 999px; background: transparent; font-size: 15px; font-weight: 600; cursor: pointer; transition: background-color .25s, border-color .25s, color .25s; }
.sk-chip:hover { border-color: var(--sk-accent); }
.sk-chip[aria-pressed="true"] { background: var(--sk-accent); border-color: var(--sk-accent); color: #0B0B0F; }
.sk-detail { min-height: 96px; }
.sk-detail-in { display: flex; align-items: center; gap: 18px; }
.sk-dic { flex: none; display: grid; place-items: center; width: 60px; height: 60px; border: 1px solid var(--sk-line); border-radius: 50%; background: var(--sk-card); }
.sk-dic .sk-ic { width: 52%; height: 52%; }
.sk-detail h3 { margin: 0; font-size: 1.5rem; letter-spacing: -.04em; font-weight: 650; }
.sk-detail p { margin: 4px 0 0; color: var(--sk-muted); font-size: 16px; line-height: 1.5; }
.sk-detail small { display: block; margin-top: 6px; color: var(--sk-gold-ink); font-size: 14px; }

@media (max-width: 800px) { .sk-foot { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { .sk-stage { aspect-ratio: 1 / 1.2; } .sk-info p { font-size: 15px; } }
@media (prefers-reduced-motion: reduce) { .sk *, .sk *::before, .sk *::after { transition: none !important; animation: none !important; } }
`;

/* -------------------------------------------------------------------------- */
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

export default function Skills({ theme = "system", className = "" }: SkillsProps) {
  const reduce = useReducedMotion();
  const [toolId, setToolId] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [hovLayer, setHovLayerState] = useState<string | null>(null);
  const [peek, setPeek] = useState<string | null>(null);

  const stage = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const stars = useRef<SVGGElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: VW, h: VH });
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);
  const dragged = useRef(false);
  const seen = useInView(stage, { once: true, amount: 0.3 });

  /* live values the animation loop reads without re-rendering React */
  const selRef = useRef<string | null>(null);
  const hovRef = useRef<string | null>(null);
  const focusRef = useRef<string | null>(null);
  const seenRef = useRef(false);
  const sim = useRef({
    clock: 0, t0: -1, v: 0, z: 0, on: false, pw: 0, tx: VW / 2, ty: VH / 2, mx: VW / 2, my: VH / 2,
    phase: LAYERS.map(() => 0), slow: LAYERS.map(() => 1), dim: LAYERS.map(() => 1),
    d: TOOLS.map(() => 0), burst: TOOLS.map(() => 1),
  });

  const cur = TOOLS.find((t) => t.id === toolId) ?? null;
  const peekTool = TOOLS.find((t) => t.id === peek) ?? null;
  selRef.current = cur ? cur.id : null;
  focusRef.current = focus;
  seenRef.current = seen || !!reduce;

  const setHov = (id: string | null) => {
    hovRef.current = id;
    setHovLayerState(id);
  };

  /* one frame of the simulation: positions, depth, gravity, docking, camera push */
  const drawRef = useRef<(dt: number, instant: boolean) => void>(() => {});
  drawRef.current = (dt, instant) => {
    const el = stage.current;
    if (!el) return;
    const s = sim.current;
    const W = el.clientWidth;
    const k = W / VW;
    const ky = el.clientHeight / VH;
    const size = clamp(W * 0.075, 32, 76) / 64;
    const e = (r: number) => (instant ? 1 : 1 - Math.exp(-dt * r));
    const docked = selRef.current !== null;

    s.clock += dt;
    if (seenRef.current && s.t0 < 0) s.t0 = s.clock;
    s.v *= Math.exp(-dt * 1.5);
    s.pw += ((s.on ? 1 : 0) - s.pw) * e(6);
    s.mx += (s.tx - s.mx) * e(10);
    s.my += (s.ty - s.my) * e(10);
    s.z += ((docked ? 1 : 0) - s.z) * e(3.5);
    const f = 1 + 0.1 * s.z; // the whole system pushes toward you while a tool is open

    if (svgRef.current) svgRef.current.style.transform = `scale(${f})`;
    if (stars.current) stars.current.style.transform = `translate(${-(s.mx - VW / 2) * 0.025 * k}px, ${-(s.my - VH / 2) * 0.025 * ky}px)`;
    const dr = (64 * DOCK * size) / 2; // radius of the zoomed tool
    if (infoRef.current) infoRef.current.style.top = `${DOCK_Y * ky + dr + 22}px`;
    if (orbRef.current) {
      orbRef.current.style.top = `${DOCK_Y * ky}px`;
      orbRef.current.style.setProperty("--dr", `${dr}px`);
    }

    LAYERS.forEach((L, l) => {
      const hot = hovRef.current === L.id;
      s.slow[l] += ((hot ? 0.12 : 1) - s.slow[l]) * e(5); // time slows on the orbit you hover
      if (!instant) s.phase[l] += dt * SPEED[l] * (0.16 * s.slow[l] + s.v);
      const lit = hot || !focusRef.current || focusRef.current === L.id;
      s.dim[l] += ((docked ? 0.18 : lit ? 1 : 0.62) - s.dim[l]) * e(6);
    });

    TOOLS.forEach((t, j) => {
      const node = nodes.current[j];
      if (!node) return;
      const th = t.th0 + s.phase[t.l];
      const sn = Math.sin(th);
      const depth = (sn + 1) / 2; // 1 = nearest the viewer
      let x = VW / 2 + A(t.l) * Math.cos(th) * f;
      let y = VH / 2 + B(t.l) * sn * f;

      const target = t.id === selRef.current ? 1 : 0;
      s.d[j] += (target - s.d[j]) * e(5);
      if (s.t0 >= 0 && s.clock - s.t0 > j * 0.07) s.burst[j] += (0 - s.burst[j]) * e(3.2);
      if (instant) {
        s.d[j] = target;
        s.burst[j] = seenRef.current ? 0 : 1;
      }
      const c = Math.max(s.d[j], s.burst[j]);

      /* the cursor pulls nearby bodies toward it */
      const dx = s.mx - x;
      const dy = s.my - y;
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / 200);
      const pull = s.pw * near * near * (1 - c);
      x += dx * pull * 0.2;
      y += dy * pull * 0.2;

      /* collapse to the logo for the opening burst, then fly up to the dock when chosen */
      x += (VW / 2 - x) * s.burst[j];
      y += (VH / 2 - y) * s.burst[j];
      x += (VW / 2 - x) * s.d[j];
      y += (DOCK_Y - y) * s.d[j];

      const base = 0.72 + 0.36 * depth + pull * 0.32;
      const scale = (base + (DOCK - base) * s.d[j]) * (1 - s.burst[j] * 0.7) * size;
      const o = Math.max((0.8 + 0.2 * depth) * s.dim[t.l] * (1 - s.burst[j]), s.d[j]);

      node.style.transform = `translate3d(${x * k}px, ${y * ky}px, 0) translate(-50%, -50%) scale(${scale})`;
      node.style.opacity = String(o);
      node.style.zIndex = String(Math.round(depth * 100) + (c > 0.04 && s.d[j] > 0.04 ? 500 : 0));
    });
  };

  useEffect(() => {
    if (reduce) {
      const redraw = () => drawRef.current(0, true);
      redraw();
      window.addEventListener("resize", redraw);
      return () => window.removeEventListener("resize", redraw);
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      drawRef.current(dt, false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  useEffect(() => {
    if (reduce) drawRef.current(0, true);
  }, [reduce, toolId, hovLayer, focus, seen]);

  /* the stage is measured so the rings are drawn in exact pixels */
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* a click anywhere that is not a tool (or Escape) sends the open tool back to its orbit */
  useEffect(() => {
    if (!cur) return;
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setToolId(null);
    const onClick = (e: MouseEvent) => {
      if (dragged.current || (e.target as Element | null)?.closest?.(".sk-bd")) return;
      setToolId(null);
    };
    window.addEventListener("keydown", onEsc);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onEsc);
      window.removeEventListener("click", onClick);
    };
  }, [cur]);

  /* drag anywhere on the stage to throw the orbits; they keep their momentum */
  const onDown = (e: React.PointerEvent) => {
    if (reduce || (e.pointerType === "mouse" && e.button !== 0)) return;
    const x0 = e.clientX;
    let last = x0;
    let moved = false;
    const mv = (ev: PointerEvent) => {
      if (!moved && Math.abs(ev.clientX - x0) < 6) return;
      moved = dragged.current = true;
      sim.current.v = clamp(sim.current.v + (ev.clientX - last) * 0.03, -9, 9);
      last = ev.clientX;
    };
    const up = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setTimeout(() => (dragged.current = false), 0);
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const s = sim.current;
    s.on = true;
    s.tx = ((e.clientX - r.left) / r.width) * VW;
    s.ty = ((e.clientY - r.top) / r.height) * VH;
  };

  const onKey = (e: React.KeyboardEvent, id: string) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = TOOLS.findIndex((t) => t.id === id);
    const n = TOOLS[(i + (e.key === "ArrowRight" ? 1 : -1) + TOOLS.length) % TOOLS.length];
    if (cur) setToolId(n.id);
    requestAnimationFrame(() => stage.current?.querySelector<HTMLButtonElement>(`[data-tool="${n.id}"]`)?.focus());
  };

  const ringState = (id: string) => (id === focus ? "sel" : id === hovLayer ? "hot" : "");

  return (
    <section className={`sk ${className}`.trim()} data-theme={theme} aria-label="Skills and tools">
      <style>{CSS}</style>
      <div className="sk-in">
        <header className="sk-header">
          <div className="sk-eyebrow">Skills &amp; Technologies</div>
          <h2 className="sk-heading">
            The tools behind
            <br />
            <span>the experience.</span>
          </h2>
          <p className="sk-intro">
            From crafting intuitive interfaces to building responsive web experiences, I combine design thinking with modern development tools to turn ideas into meaningful digital products.
          </p>
        </header>

        <div
          className="sk-stage"
          ref={stage}
          data-docked={!!cur}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerLeave={() => (sim.current.on = false)}
          onClickCapture={(e) => {
            if (dragged.current) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
        >
          <svg className="sk-svg" ref={svgRef} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
            <defs>
              <linearGradient id="sk-trail" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="90" y2="-30">
                <stop offset="0" style={{ stopColor: "var(--sk-ink)", stopOpacity: 1 }} />
                <stop offset="1" style={{ stopColor: "var(--sk-ink)", stopOpacity: 0 }} />
              </linearGradient>
            </defs>

            <g ref={stars}>
              {STARS.map((s, i) => (
                <circle key={i} className="sk-star" cx={(s.x * box.w) / VW} cy={(s.y * box.h) / VH} r={s.r * Math.max(0.7, box.w / VW)} opacity={s.o} />
              ))}

              {TWINKLES.map((t, i) => (
                <circle
                  key={`tw-${i}`}
                  className="sk-twinkle"
                  cx={(t.x * box.w) / VW}
                  cy={(t.y * box.h) / VH}
                  r={t.r * Math.max(0.7, box.w / VW)}
                  style={{ "--t": `${t.t}s`, "--d": `${t.d}s` } as React.CSSProperties}
                />
              ))}

              {SPARKS.map((s, i) => (
                <g
                  key={`sp-${i}`}
                  transform={`translate(${(s.x * box.w) / VW} ${(s.y * box.h) / VH}) scale(${s.s * Math.max(0.7, box.w / VW)})`}
                >
                  <path
                    className="sk-spark"
                    d="M0 -9C1 -2 2 -1 9 0 2 1 1 2 0 9-1 2-2 1-9 0-2-1-1-2 0-9Z"
                    style={{ "--d": `${s.d}s` } as React.CSSProperties}
                  />
                </g>
              ))}

              {/* occasional shooting star */}
              <g transform={`translate(${box.w * 0.85} ${box.h * 0.08})`}>
                <g className="sk-shoot">
                  <path d="M0 0L90 -30" stroke="url(#sk-trail)" strokeWidth="2" strokeLinecap="round" fill="none" />
                </g>
              </g>
            </g>

            {LAYERS.map((L, l) => (
              <ellipse key={L.id} className="sk-ring" data-s={ringState(L.id)} cx={box.w / 2} cy={box.h / 2} rx={(A(l) * box.w) / VW} ry={(B(l) * box.h) / VH} />
            ))}
          </svg>

          <div className="sk-core" aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sk-logo" src="/icons/logo.png" alt="" draggable={false} />
          {seen && !reduce && cur && <span key={cur.id} className="sk-ping" aria-hidden="true" />}

          {TOOLS.map((t, j) => (
            <button
              key={t.id}
              type="button"
              className="sk-bd"
              data-tool={t.id}
              ref={(n) => {
                nodes.current[j] = n;
              }}
              aria-pressed={t.id === toolId}
              aria-label={`${t.name}, ${t.layer.name}`}
              title={t.name}
              onClick={() => {
                setFocus(null);
                setToolId(t.id === toolId ? null : t.id);
              }}
              onKeyDown={(e) => onKey(e, t.id)}
              onPointerEnter={() => {
                setHov(t.layer.id);
                setPeek(t.id);
              }}
              onPointerLeave={() => {
                setHov(null);
                setPeek(null);
              }}
              onFocus={() => setHov(t.layer.id)}
              onBlur={() => setHov(null)}
            >
              <span className="sk-ic">{t.icon}</span>
            </button>
          ))}

          <div className="sk-orb" ref={orbRef} aria-hidden="true">
            {cur &&
              INFO[cur.id].uses.map(([h, d], i) => (
                <div className="sk-call" data-i={i} key={`${cur.id}-${h}`} style={{ animationDelay: `${0.32 + i * 0.12}s, 0s` }}>
                  <b>{h}</b>
                  <span>{d}</span>
                </div>
              ))}
          </div>

          <div className="sk-info" ref={infoRef} aria-live="polite">
            <AnimatePresence mode="wait">
              {cur && (
                <motion.div
                  key={cur.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 0.28 } }}
                  exit={{ opacity: 0, y: -6, transition: { duration: reduce ? 0 : 0.12 } }}
                >
                  <h3>{cur.name}</h3>
                  <p>{INFO[cur.id].story}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="sk-hint">Drag to throw the orbits. Hover to slow one down. Click a tool to zoom in. Click anywhere to go back.</p>

        <div className="sk-foot">
          <div className="sk-chips" role="group" aria-label="Orbits">
            {LAYERS.map((L) => (
              <button
                key={L.id}
                type="button"
                className="sk-chip"
                aria-pressed={L.id === focus}
                onClick={() => {
                  setToolId(null);
                  setFocus(focus === L.id ? null : L.id);
                }}
                onPointerEnter={() => setHov(L.id)}
                onPointerLeave={() => setHov(null)}
              >
                {L.name}
              </button>
            ))}
          </div>

          <div className="sk-detail" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              {peekTool && !cur && (
                <motion.div key={peekTool.id} className="sk-detail-in" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reduce ? 0 : 0.16 }}>
                  <span className="sk-dic">
                    <span className="sk-ic">{peekTool.icon}</span>
                  </span>
                  <div>
                    <h3>{peekTool.name}</h3>
                    <p>{peekTool.description}</p>
                    <small>In the {peekTool.layer.name} orbit. Click to zoom in.</small>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}