"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUp, ArrowUpRight, Search, Shuffle, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import { projects, isPublished, type Project } from "@/data/projects";

/* Same tokens as the skills and experience pages (gold accent). */
const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;600;700&family=Schibsted+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
.sk{
  --bg:#f7f5f0; --paper:#F7F8F4; --fg:#101512; --muted:rgba(16,21,18,.72); --faint:rgba(16,21,18,.55);
  --line:rgba(16,21,18,.22); --accent:#D4AF37; --accent-text:#8F6A08;
  background:var(--bg); color:var(--fg);
  font-family:'Schibsted Grotesk',ui-sans-serif,system-ui,sans-serif;
  color-scheme:light;
  --board:#F7F8F4; --t-bg:#FFFFFF; --t-edge:rgba(16,21,18,.25); --t-line:rgba(16,21,18,.3);
  --t-fg:#101512; --t-dim:rgba(16,21,18,.62); --t-num:#8F6A08; --t-sel:#8F6A08; --t-ok:#2E6F5E; --t-soon:rgba(16,21,18,.4);
}
@media (prefers-color-scheme: dark){
  .sk{ --bg:#0b0b0f; --paper:#1A211C; --fg:#E7EAE3; --muted:rgba(231,234,227,.72); --faint:rgba(231,234,227,.55);
       --line:rgba(231,234,227,.2); --accent:#D4AF37; --accent-text:#D4AF37;
       color-scheme:dark;
       --board:#0A0D0B; --t-bg:#1A211C; --t-edge:rgba(255,255,255,.05); --t-line:rgba(0,0,0,.7);
       --t-fg:#E7EAE3; --t-dim:rgba(231,234,227,.7); --t-num:#D4AF37; --t-sel:#D4AF37; --t-ok:#BFE3C8; --t-soon:rgba(231,234,227,.45); }
}
.sk-display{font-family:'Familjen Grotesk',ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.04em;line-height:.98}
.sk-mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.sk-muted{color:var(--muted)} .sk-faint{color:var(--faint)} .sk-accent{color:var(--accent-text)}
.sk-bdr{border-color:var(--line)}
.sk-accent-bg{background:var(--accent)}
.sk-link:focus-visible{outline:2px solid var(--fg);outline-offset:3px}
.sk-link:disabled{opacity:.3;cursor:not-allowed}
.sk-hot{--fg:#101512;--line:rgba(16,21,18,.35);background:#D4AF37;color:#101512}
.sk-ticket{background:var(--paper);color:var(--fg);border:2px solid var(--fg);border-top:0}
@keyframes sk-flip{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
.sk-flip{display:inline-block;animation:sk-flip .1s ease-out}
@media (prefers-reduced-motion: reduce){.sk-flip{animation:none}}
`;

/* ================================================================== */
/*  SPLIT-FLAP TEXT (unchanged behaviour)                              */
/* ================================================================== */

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const fit = (s: string, len: number) => {
  const u = s.toUpperCase();
  return (u.length > len ? u.slice(0, len - 1) + "…" : u).padEnd(len, " ");
};
const TILE = 0.78;
const GAP = 1.5;
const colW = (len: number) => `calc(${len * TILE}em + ${(len - 1) * GAP}px)`;

function FlapText({ text, len, delay = 0, color, reduce }: { text: string; len: number; delay?: number; color: string; reduce: boolean | null }) {
  const target = fit(text, len);
  const [shown, setShown] = useState(() => " ".repeat(len));
  const cur = useRef(shown);

  useEffect(() => {
    if (reduce) {
      cur.current = target;
      setShown(target);
      return;
    }
    let t = 0;
    const id = setInterval(() => {
      t++;
      let done = true;
      const next = Array.from(target)
        .map((c, i) => {
          if (t >= 3 + Math.floor(i * 1.2) + delay) return c;
          done = false;
          return c === " " && cur.current[i] === " " ? " " : CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join("");
      cur.current = next;
      setShown(next);
      if (done) clearInterval(id);
    }, 55);
    return () => clearInterval(id);
  }, [target, reduce, delay]);

  return (
    <span aria-hidden className="inline-flex" style={{ gap: GAP }}>
      {Array.from(shown).map((c, i) => (
        <span
          key={i}
          className="sk-mono relative inline-flex items-center justify-center overflow-hidden rounded-xs font-medium leading-none"
          style={{ width: `${TILE}em`, height: "1.35em", background: "var(--t-bg)", boxShadow: "inset 0 0 0 1px var(--t-edge)", color }}
        >
          <span key={c} className="sk-flip">
            {c}
          </span>
          <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px" style={{ background: "var(--t-line)" }} />
        </span>
      ))}
    </span>
  );
}

function useMedia(query: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const f = () => setM(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, [query]);
  return m;
}

/* ================================================================== */
/*  BOARDING PASS: sticky on desktop, bottom sheet on mobile           */
/* ================================================================== */

const num = (id: number) => String(id).padStart(2, "0");
const typeOf = (p: Project) => (isPublished(p) ? p.category.split("·")[0].trim() : "Coming soon");
const GOLD = "#D4AF37";
const PAGE = 8;
type SortKey = "no" | "title" | "type";

function Pass({ cur, idx, total, onStep, reduce }: { cur: Project; idx: number; total: number; onStep: (d: number) => void; reduce: boolean | null }) {
  const pub = isPublished(cur);
  return (
    <div>
      <div className="sk-mono mb-3 flex items-center justify-between text-[11px] uppercase tracking-widest">
        <button type="button" onClick={() => onStep(-1)} disabled={idx <= 0} aria-label="Previous project" className="sk-link inline-flex items-center gap-1">
          <ArrowLeft size={14} /> Prev
        </button>
        <span className="sk-faint">
          Gate {num(idx + 1)} / {num(total)}
        </span>
        <button type="button" onClick={() => onStep(1)} disabled={idx >= total - 1} aria-label="Next project" className="sk-link inline-flex items-center gap-1">
          Next <ArrowRight size={14} />
        </button>
      </div>

      {/* printer slot */}
      <div className="relative mx-auto h-3 rounded-full border-2" style={{ background: "#0A0D0B", borderColor: "var(--fg)" }} aria-hidden>
        <span className="absolute right-4 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full" style={{ background: GOLD }} />
      </div>

      <motion.article
        key={cur.id}
        initial={reduce ? false : { clipPath: "inset(0 0 100% 0)", y: -28 }}
        animate={{ clipPath: "inset(0 -20px 0% -20px)", y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="sk-ticket relative mx-4 rounded-b-xl"
        aria-live="polite"
      >
        <div className="relative aspect-video">
          <Image src={cur.image} alt={cur.title} fill sizes="(min-width:1024px) 340px, 90vw" className="object-cover" />
        </div>

        <div className="p-5">
          <p className="sk-mono text-[11px] uppercase tracking-widest sk-accent">Boarding pass · {pub ? cur.category : "Coming soon"}</p>
          <h2 className="sk-display mt-2 text-3xl font-bold">{cur.title}</h2>
          <p className="mt-3 line-clamp-4 text-sm leading-6 sk-muted">{pub ? cur.overview : "This project is on its way."}</p>

          {pub && (
            <>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="sk-faint">Role</dt>
                  <dd className="mt-0.5 font-semibold">{cur.info.role}</dd>
                </div>
                <div>
                  <dt className="sk-faint">Duration</dt>
                  <dd className="mt-0.5 font-semibold">{cur.info.duration}</dd>
                </div>
              </dl>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {cur.technologies.map((t) => (
                  <li key={t} className="rounded-md border px-2 py-0.5 text-xs" style={{ borderColor: "var(--line)" }}>
                    {t}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* perforation */}
        <div className="relative border-t-2 border-dashed" style={{ borderColor: "var(--line)" }}>
          <span aria-hidden className="absolute -left-3.75 -top-3 h-6 w-6 rounded-full border-r-2" style={{ background: "var(--bg)", borderColor: "var(--fg)" }} />
          <span aria-hidden className="absolute -right-3.75 -top-3 h-6 w-6 rounded-full border-l-2" style={{ background: "var(--bg)", borderColor: "var(--fg)" }} />
        </div>

        <div className="flex items-end gap-4 p-5">
          <div>
            <p className="sk-mono text-[11px] uppercase tracking-widest sk-faint">Project no</p>
            <p className="sk-display text-5xl font-bold">{num(cur.id)}</p>
          </div>
          <span
            aria-hidden
            className="mb-1 block h-12 flex-1"
            style={{ backgroundImage: "repeating-linear-gradient(90deg,var(--fg) 0 2px,transparent 2px 5px,var(--fg) 5px 6px,transparent 6px 9px)" }}
          />
        </div>

        {pub && (
          <div className="flex flex-col gap-2 px-5 pb-5">
            <Link href={`/projects/${cur.id}`} className="sk-link sk-accent-bg inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold" style={{ color: "#101512" }}>
              Open project <ArrowUpRight size={16} />
            </Link>
            {(cur.github || cur.figma) && (
              <div className="flex gap-2">
                {cur.github && (
                  <a href={cur.github} target="_blank" rel="noopener noreferrer" className="sk-link flex-1 rounded-lg border-2 px-3 py-2 text-center text-xs font-semibold" style={{ borderColor: "var(--fg)" }}>
                    GitHub ↗
                  </a>
                )}
                {cur.figma && (
                  <a href={cur.figma} target="_blank" rel="noopener noreferrer" className="sk-link flex-1 rounded-lg border-2 px-3 py-2 text-center text-xs font-semibold" style={{ borderColor: "var(--fg)" }}>
                    Figma ↗
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </motion.article>
    </div>
  );
}

/* ================================================================== */
/*  PAGE                                                               */
/* ================================================================== */

export default function ProjectsPage() {
  const reduce = useReducedMotion();
  const small = useMedia("(max-width: 639px)");
  const sheetMode = useMedia("(max-width: 1023px)");
  const drag = useDragControls();

  const [cat, setCat] = useState("All");
  const [tech, setTech] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "no", dir: 1 });
  const [sel, setSel] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [clock, setClock] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const search = useRef<HTMLInputElement>(null);

  /* filter options, with counts so people know what is behind each chip */
  const cats = useMemo(() => {
    const m = new Map<string, number>();
    projects.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1));
    return [["All", projects.length] as const, ...Array.from(m.entries())];
  }, []);
  const techs = useMemo(() => {
    const m = new Map<string, number>();
    projects.forEach((p) => p.technologies.forEach((t) => m.set(t, (m.get(t) ?? 0) + 1)));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, []);

  useEffect(() => {
    const f = () =>
      setClock(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Dhaka" }).format(new Date()));
    f();
    const id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);

  /* "/" jumps to search, Esc closes the sheet */
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(el.tagName)) {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === "Escape") setSheet(false);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sheet && sheetMode ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheet, sheetMode]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = projects.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (!tech || p.technologies.includes(tech)) &&
        (!needle || [p.title, p.category, ...p.technologies].join(" ").toLowerCase().includes(needle)),
    );
    const val = (p: Project) => (sort.key === "no" ? p.id : sort.key === "title" ? p.title.toLowerCase() : typeOf(p).toLowerCase());
    return [...out].sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0) * sort.dir);
  }, [cat, tech, q, sort]);

  useEffect(() => setPage(0), [cat, tech, q, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const pageRows = rows.slice(page * PAGE, page * PAGE + PAGE);
  const cur = rows.find((p) => p.id === sel) ?? pageRows[0];
  const idx = cur ? rows.findIndex((p) => p.id === cur.id) : -1;

  const titleLen = small ? 18 : 22;
  const typeLen = 12;
  const toggleSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: 1 }));
  const reset = () => {
    setQ("");
    setCat("All");
    setTech("");
  };

  /* select a project and jump the board to the page it lives on */
  const select = (id: number, focus = false) => {
    setSel(id);
    const i = rows.findIndex((p) => p.id === id);
    if (i >= 0) setPage(Math.floor(i / PAGE));
    if (focus) setTimeout(() => list.current?.querySelector<HTMLButtonElement>(`button[data-id="${id}"]`)?.focus(), 60);
  };
  const step = (d: number, focus = false) => {
    const n = rows[Math.min(rows.length - 1, Math.max(0, idx + d))];
    if (n) select(n.id, focus);
  };
  const surprise = () => {
    const pool = rows.filter((p) => p.id !== cur?.id);
    const n = pool[Math.floor(Math.random() * pool.length)];
    if (n) {
      select(n.id);
      if (sheetMode) setSheet(true);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") (e.preventDefault(), step(1, true));
    else if (e.key === "ArrowUp") (e.preventDefault(), step(-1, true));
    else if (e.key === "ArrowRight") setPage((p) => Math.min(pages - 1, p + 1));
    else if (e.key === "ArrowLeft") setPage((p) => Math.max(0, p - 1));
  };

  const sortBtn = (key: SortKey, label: string, len: number) => (
    <button
      type="button"
      onClick={() => toggleSort(key)}
      aria-label={`Sort by ${label}`}
      className="sk-link sk-mono flex items-center gap-1 text-left text-[10px] uppercase tracking-widest"
      style={{ width: colW(len), color: sort.key === key ? "var(--accent-text)" : "var(--faint)" }}
    >
      {label}
      {sort.key === key && (sort.dir === 1 ? <ArrowDown size={11} /> : <ArrowUp size={11} />)}
    </button>
  );

  const chip = (on: boolean) => ({ borderColor: "var(--fg)", background: on ? GOLD : "transparent", color: on ? "#101512" : "var(--fg)" });
  const from = rows.length ? page * PAGE + 1 : 0;
  const to = Math.min(rows.length, page * PAGE + PAGE);

  return (
    <main className="sk min-h-screen overflow-x-clip">
      <style>{THEME_CSS}</style>
      <Navbar />

      <section className="border-t-2" style={{ borderColor: "var(--fg)" }}>
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h1 className="sk-display text-5xl font-bold sm:text-7xl">Project departures</h1>
            <p className="max-w-xs text-sm leading-6 sk-muted">
              {projects.length} projects. Search, filter by type or tool, or hover a row to preview it.
            </p>
          </header>

          {/* controls */}
          <div className="mb-6 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative block flex-1">
                <span className="sr-only">Search projects</span>
                <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                <input
                  ref={search}
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && (setQ(""), e.currentTarget.blur())}
                  placeholder="Search by name, type or tool"
                  className="w-full rounded-lg border-2 bg-transparent py-2.5 pl-9 pr-10 text-sm outline-none placeholder:opacity-50 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
                  style={{ borderColor: "var(--fg)" }}
                />
                <kbd aria-hidden className="sk-mono absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border px-1.5 text-[10px] sk-faint sm:block" style={{ borderColor: "var(--line)" }}>
                  /
                </kbd>
              </label>
              <button
                type="button"
                onClick={surprise}
                disabled={rows.length < 2}
                className="sk-link inline-flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-2.5 text-sm font-semibold"
                style={{ borderColor: "var(--fg)" }}
              >
                <Shuffle size={15} /> Surprise me
              </button>
            </div>

            <div role="radiogroup" aria-label="Filter by type" className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              {cats.map(([c, n]) => (
                <button key={c} type="button" role="radio" aria-checked={c === cat} onClick={() => setCat(c)} className="sk-link shrink-0 rounded-full border-2 px-3 py-1 text-xs font-semibold sm:text-sm" style={chip(c === cat)}>
                  {c} <span className="sk-mono opacity-60">{n}</span>
                </button>
              ))}
            </div>

            <div role="radiogroup" aria-label="Filter by tool" className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              <span className="sk-mono shrink-0 text-[11px] uppercase tracking-widest sk-faint">Tool</span>
              {techs.map(([t]) => (
                <button key={t} type="button" role="radio" aria-checked={t === tech} onClick={() => setTech(t === tech ? "" : t)} className="sk-link shrink-0 rounded-md border px-2.5 py-1 text-xs font-medium" style={{ ...chip(t === tech), borderColor: t === tech ? "var(--fg)" : "var(--line)" }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            {/* THE BOARD */}
            <div className="rounded-xl border-2 p-3 sm:p-6" style={{ background: "var(--board)", borderColor: "var(--fg)" }}>
              <div className="flex items-center justify-between pb-3">
                <p className="sk-mono text-xs uppercase tracking-widest sk-accent">
                  {rows.length === projects.length ? `${rows.length} departures` : `${rows.length} of ${projects.length} departures`}
                </p>
                <p className="sk-mono text-xs tracking-widest sk-faint" aria-hidden>
                  Chattogram {clock}
                </p>
              </div>

              {/* runway: where the selected project sits in the full list */}
              <div className="relative mb-4 h-0.75 w-full" style={{ background: "var(--line)" }} aria-hidden>
                <motion.div className="absolute inset-y-0 left-0" style={{ background: GOLD }} animate={{ width: rows.length ? `${((idx + 1) / rows.length) * 100}%` : "0%" }} transition={{ type: "spring", stiffness: 160, damping: 24 }} />
              </div>

              <div className="overflow-hidden text-[12px] sm:text-base lg:text-[15px] xl:text-base">
                <div className="mb-2 flex items-center gap-3 sm:gap-5" style={{ paddingLeft: 12 }}>
                  {sortBtn("no", "No", 2)}
                  {sortBtn("title", "Project", titleLen)}
                  <span className="hidden md:block lg:hidden xl:block">{sortBtn("type", "Type", typeLen)}</span>
                  <span className="sk-mono ml-auto text-[10px] uppercase tracking-widest sk-faint">Status</span>
                </div>

                <ul ref={list} onKeyDown={onKeyDown}>
                  {Array.from({ length: PAGE }, (_, i) => {
                    const p = pageRows[i];
                    const on = !!p && cur?.id === p.id;
                    const open = p ? isPublished(p) : false;
                    const d = i * 2;
                    const inner = (
                      <>
                        <FlapText text={p ? num(p.id) : ""} len={2} delay={d} color="var(--t-num)" reduce={reduce} />
                        <FlapText text={p?.title ?? ""} len={titleLen} delay={d} color={on ? "var(--t-sel)" : "var(--t-fg)"} reduce={reduce} />
                        <span className="hidden md:block lg:hidden xl:block">
                          <FlapText text={p ? typeOf(p) : ""} len={typeLen} delay={d + 2} color="var(--t-dim)" reduce={reduce} />
                        </span>
                        <span className="ml-auto">
                          <FlapText text={p ? (open ? "OPEN" : "SOON") : ""} len={4} delay={d + 4} color={open ? "var(--t-ok)" : "var(--t-soon)"} reduce={reduce} />
                        </span>
                      </>
                    );
                    return (
                      <li key={i} className="border-t sk-bdr">
                        {p ? (
                          <button
                            type="button"
                            data-id={p.id}
                            aria-pressed={on}
                            aria-label={`${p.title}, ${typeOf(p)}, ${open ? "open" : "coming soon"}`}
                            onPointerEnter={(e) => e.pointerType === "mouse" && !sheetMode && setSel(p.id)}
                            onClick={() => {
                              setSel(p.id);
                              if (sheetMode) setSheet(true);
                            }}
                            className="sk-link relative flex w-full items-center gap-3 py-2 pl-3 text-left outline-none transition-colors sm:gap-5"
                            style={{ background: on ? "rgba(212,175,55,.1)" : "transparent" }}
                          >
                            <span aria-hidden className="absolute inset-y-0 left-0 w-1 transition-opacity" style={{ background: GOLD, opacity: on ? 1 : 0 }} />
                            {inner}
                          </button>
                        ) : (
                          <div aria-hidden className="flex items-center gap-3 py-2 pl-3 sm:gap-5">
                            {inner}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {rows.length === 0 && (
                <div className="mt-4 text-sm sk-muted">
                  <p>No project matches that combination.</p>
                  <button type="button" onClick={reset} className="sk-link mt-2 inline-flex items-center gap-1 font-semibold underline underline-offset-4">
                    <X size={14} /> Clear search and filters
                  </button>
                </div>
              )}

              {/* pager */}
              <div className="mt-4 flex items-center justify-between border-t pt-3 sk-bdr">
                <p className="sk-mono text-[11px] tracking-widest sk-faint">
                  {from}–{to} of {rows.length}
                </p>
                <div className="flex items-center gap-3 text-sm">
                  <button type="button" onClick={() => setPage((p) => p - 1)} disabled={page === 0} aria-label="Previous page" className="sk-link rounded-md border-2 p-1.5" style={{ borderColor: "var(--fg)" }}>
                    <ArrowLeft size={16} />
                  </button>
                  <span aria-label={`Page ${page + 1} of ${pages}`}>
                    <FlapText text={`${page + 1}/${pages}`} len={5} color="var(--t-fg)" reduce={reduce} />
                  </span>
                  <button type="button" onClick={() => setPage((p) => p + 1)} disabled={page >= pages - 1} aria-label="Next page" className="sk-link rounded-md border-2 p-1.5" style={{ borderColor: "var(--fg)" }}>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* STICKY PASS (desktop) */}
            {!sheetMode && cur && (
              <aside className="lg:sticky lg:top-24">
                <Pass cur={cur} idx={idx} total={rows.length} onStep={step} reduce={reduce} />
              </aside>
            )}
          </div>
        </div>
      </section>

      {/* BOTTOM SHEET (tablet and mobile) */}
      <AnimatePresence>
        {sheetMode && sheet && cur && (
          <>
            <motion.button type="button" aria-label="Close preview" className="fixed inset-0 z-40 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={cur.title}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90vh] max-w-md overflow-y-auto rounded-t-2xl border-2 border-b-0 px-3 pb-8 pt-2"
              style={{ background: "var(--bg)", borderColor: "var(--fg)" }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              drag="y"
              dragListener={false}
              dragControls={drag}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, i) => i.offset.y > 120 && setSheet(false)}
            >
              <div className="flex touch-none justify-center py-3" onPointerDown={(e) => drag.start(e)} aria-hidden>
                <span className="h-1.5 w-12 rounded-full" style={{ background: "var(--line)" }} />
              </div>
              <Pass cur={cur} idx={idx} total={rows.length} onStep={(d) => step(d)} reduce={reduce} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* CTA */}
      <section className="sk-hot">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
          <h2 className="sk-display max-w-3xl text-5xl font-bold sm:text-7xl">Have a project in mind?</h2>
          <p className="mt-6 max-w-md text-lg leading-8">I&apos;m always interested in working on meaningful digital experiences and creative projects.</p>
          <Link href="/#contact" className="sk-link group mt-10 inline-flex items-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold transition-transform hover:-translate-y-0.5" style={{ background: "#101512", color: "#E7EAE3" }}>
            Let&apos;s talk
            <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </main>
  );
}