"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Barlow_Condensed, Hanken_Grotesk } from "next/font/google";

/* ------------------------------------------------------------------ */
/*  Fonts: condensed signage face for the board / signs, grotesk body  */
/* ------------------------------------------------------------------ */
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--lr-display",
});
const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--lr-body",
});

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */
const BACK_HREF = "/"; // change to "/#projects" if that's where your list lives

const project = {
  title: "Laravel Railway",
  overview:
    "A railway management web application developed as part of a university Software Development course. Built collaboratively with a teammate, the project focused on applying software engineering principles and Laravel development to solve railway-related management challenges.",
  problem: [
    "Railway-related information and management processes can become difficult to organize manually",
    "A structured system is needed to manage railway operations and related information",
    "The project required translating software development concepts into a functional application",
    "Collaborative development required clear task distribution and integration of different components",
  ],
  solution: [
    "Developed a web-based railway management application using the Laravel framework",
    "Collaborated with a teammate throughout the software development lifecycle",
    "Applied structured backend development and database management concepts",
    "Focused on building an organized application with a clear user workflow",
  ],
  info: {
    category: "Web application",
    client: "University course project",
    duration: "Academic project",
    role: "Full stack developer",
  },
  technologies: ["PHP", "Laravel", "MySQL", "HTML", "CSS", "JavaScript"],
  impact:
    "Successfully applied university software development concepts through a collaborative Laravel-based railway management project.",
  stat: "Laravel",
  statLabel: "Collaborative railway management web application",
};

/* Put your screenshots in /public/projects/lara-railway/ and edit this list.
   Missing files show a placeholder, so the page works before you add them. */
const screens = [
  { src: "/images/lara_rail/home.png", caption: "Home page" },
  { src: "/images/lara_rail/train_search.png", caption: "Train search" },
  { src: "/images/lara_rail/available_train.png", caption: "Available trains" },
  { src: "/images/lara_rail/payment.png", caption: "Payment" },
  { src: "/images/lara_rail/ticket.png", caption: "Ticket" },
  { src: "/images/lara_rail/admin_dashboard.png", caption: "Admin dashboard" },
  { src: "/images/lara_rail/train_details.png", caption: "Train details" },
];

const roles = [
  {
    badge: "Frontend",
    title: "Interface and frontend",
    text: "Designed and built the UI end to end. There was no Figma file, so the layouts were worked out directly in code.",
  },
  {
    badge: "Backend",
    title: "Part of the backend",
    text: "Took on a share of the Laravel backend and database work alongside my teammate.",
  },
  {
    badge: "Team",
    title: "Working with a teammate",
    text: "Split the work between two people, then brought both halves together into one application.",
  },
];

const STATIONS = [
  { id: "departure", label: "Departure" },
  { id: "overview", label: "Overview" },
  { id: "screens", label: "Screens" },
  { id: "signals", label: "Problem and solution" },
  { id: "role", label: "My line" },
  { id: "stack", label: "Stack" },
  { id: "terminus", label: "Terminus" },
];

/* ------------------------------------------------------------------ */
/*  Hero: interactive track plan                                       */
/* ------------------------------------------------------------------ */
type RouteKey = "A" | "B" | "C";

const ROUTES: Record<
  RouteKey,
  { d: string; y: number; deg: number; sign: string; title: string; text: string }
> = {
  A: {
    d: "M0 160 H300 C360 160 360 64 420 64 H940",
    y: 64,
    deg: -22,
    sign: "Interface",
    title: "Interface and frontend",
    text: "The screens and the user workflow. I designed and built them directly in code, with no design file to start from.",
  },
  B: {
    d: "M0 160 H940",
    y: 160,
    deg: 0,
    sign: "Backend",
    title: "Laravel backend",
    text: "Routes, logic and data handling in Laravel. I took on a share of this alongside my teammate.",
  },
  C: {
    d: "M0 160 H300 C360 160 360 256 420 256 H940",
    y: 256,
    deg: 22,
    sign: "Database",
    title: "Database",
    text: "MySQL holds the railway data. This part of the project applied structured database management concepts.",
  },
};
const ORDER: RouteKey[] = ["A", "B", "C"];
const OFF = -40; // front of the train is fully off the left edge
const UNIT_GAP = 60; // centre to centre between train units
const STOP_BACK = 48; // how far before the buffer stop the train halts

function TrackPlan() {
  const [target, setTarget] = useState<RouteKey>("A");
  const [route, setRoute] = useState<RouteKey>("A");
  const [phase, setPhase] = useState<"moving" | "arrived">("moving");
  const [signal, setSignal] = useState<"red" | "green">("red");

  const pathRefs = useRef<Record<RouteKey, SVGPathElement | null>>({
    A: null,
    B: null,
    C: null,
  });
  const unitRefs = useRef<(SVGGElement | null)[]>([]);
  const groupRef = useRef<HTMLDivElement>(null);
  const dist = useRef(OFF);
  const cur = useRef<RouteKey>("A");
  const token = useRef(0);
  const raf = useRef(0);

  /* put every unit of the train on the path, each at its own distance,
     so the train bends through the curve like real stock */
  const place = useCallback((r: RouteKey, d: number) => {
    const p = pathRefs.current[r];
    if (!p) return;
    const L = p.getTotalLength();
    unitRefs.current.forEach((g, i) => {
      if (!g) return;
      const dd = d - i * UNIT_GAP;
      let x: number;
      let y: number;
      let a: number;
      if (dd <= 0) {
        const p0 = p.getPointAtLength(0);
        x = p0.x + dd;
        y = p0.y;
        a = 0;
      } else {
        const c = Math.min(dd, L);
        const pt = p.getPointAtLength(c);
        const q = p.getPointAtLength(Math.min(L, c + 1));
        const q0 = p.getPointAtLength(Math.max(0, c - 1));
        x = pt.x;
        y = pt.y;
        a = (Math.atan2(q.y - q0.y, q.x - q0.x) * 180) / Math.PI;
      }
      g.setAttribute("transform", `translate(${x} ${y}) rotate(${a})`);
    });
  }, []);

  const go = useCallback(
    async (to: RouteKey) => {
      const t = ++token.current;
      cancelAnimationFrame(raf.current);
      const alive = () => t === token.current;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wait = (ms: number) =>
        new Promise<void>((r) => window.setTimeout(r, ms));
      const tween = (from: number, end: number, ms: number, r: RouteKey) =>
        new Promise<boolean>((resolve) => {
          const t0 = performance.now();
          const step = (now: number) => {
            if (!alive()) {
              resolve(false);
              return;
            }
            const k = Math.min(1, (now - t0) / ms);
            const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
            const d = from + (end - from) * e;
            dist.current = d;
            place(r, d);
            if (k < 1) raf.current = requestAnimationFrame(step);
            else resolve(true);
          };
          raf.current = requestAnimationFrame(step);
        });
      const stopOf = (r: RouteKey) =>
        (pathRefs.current[r]?.getTotalLength() ?? 940) - STOP_BACK;

      setPhase("moving");

      if (cur.current !== to) {
        setSignal("red");
        if (!reduce && dist.current > OFF) {
          const ok = await tween(
            dist.current,
            OFF,
            Math.max(450, (dist.current - OFF) * 1.05),
            cur.current
          );
          if (!ok) return;
        }
        cur.current = to;
        setRoute(to);
        dist.current = OFF;
        place(to, OFF);
        if (!reduce) {
          await wait(520);
          if (!alive()) return;
        }
      }

      setSignal("green");
      const stop = stopOf(to);
      if (reduce) {
        dist.current = stop;
        place(to, stop);
      } else {
        await wait(280);
        if (!alive()) return;
        const ok = await tween(
          dist.current,
          stop,
          Math.max(800, (stop - dist.current) * 1.35),
          to
        );
        if (!ok) return;
      }
      setSignal("red");
      setPhase("arrived");
    },
    [place]
  );

  /* the one orchestrated moment: the train rolls in on load */
  useEffect(() => {
    place("A", OFF);
    const t = window.setTimeout(() => go("A"), 650);
    return () => {
      window.clearTimeout(t);
      token.current += 1;
      cancelAnimationFrame(raf.current);
    };
  }, [go, place]);

  const choose = (r: RouteKey) => {
    if (r === target && phase === "arrived") return;
    setTarget(r);
    go(r);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const i = ORDER.indexOf(target);
    let n = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % 3;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i + 2) % 3;
    else return;
    e.preventDefault();
    const r = ORDER[n];
    choose(r);
    requestAnimationFrame(() =>
      groupRef.current
        ?.querySelector<HTMLElement>(`[data-r="${r}"]`)
        ?.focus()
    );
  };

  const info = ROUTES[target];

  return (
    <div className="lr-planCard">
      <div className="lr-plan">
        <svg
          className="lr-plan-svg"
          viewBox="0 0 1000 350"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Track diagram. A train can be routed to the Interface, Backend or Database platform."
        >
          {/* platforms */}
          {ORDER.map((k) => (
            <g key={k}>
              <rect x="600" y={ROUTES[k].y + 13} width="305" height="16" fill="#C5CDD2" />
              <rect x="600" y={ROUTES[k].y + 13} width="305" height="3" fill="#F4C20D" />
            </g>
          ))}

          {/* sleepers */}
          <g fill="none" stroke="#101820" strokeOpacity=".3" strokeWidth="18" strokeDasharray="3 11">
            {ORDER.map((k) => (
              <path key={k} d={ROUTES[k].d} />
            ))}
          </g>
          {/* rails: outer then inner gives two parallel rails */}
          <g fill="none" stroke="#101820" strokeWidth="10">
            {ORDER.map((k) => (
              <path
                key={k}
                d={ROUTES[k].d}
                ref={(el) => {
                  pathRefs.current[k] = el;
                }}
              />
            ))}
          </g>
          <g fill="none" stroke="#F4F6F6" strokeWidth="6">
            {ORDER.map((k) => (
              <path key={k} d={ROUTES[k].d} />
            ))}
          </g>
          {/* the lit route, like a signalling diagram */}
          <path
            key={route}
            className="lr-lit"
            d={ROUTES[route].d}
            pathLength={1}
          />

          {/* buffer stops */}
          {ORDER.map((k) => (
            <rect
              key={k}
              x="926"
              y={ROUTES[k].y - 10}
              width="18"
              height="20"
              rx="2"
              fill="#D32F2F"
              stroke="#101820"
              strokeWidth="2"
            />
          ))}

          {/* points indicator */}
          <rect x="283" y="176" width="34" height="18" rx="3" fill="#101820" />
          <g transform="translate(300 185)">
            <g className="lr-pt" style={{ transform: `rotate(${ROUTES[route].deg}deg)` }}>
              <line x1="-10" y1="0" x2="10" y2="0" stroke="#F4C20D" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>

          {/* signal */}
          <rect x="199" y="132" width="4" height="20" fill="#101820" />
          <rect x="194" y="150" width="14" height="4" rx="1" fill="#101820" />
          <rect x="190" y="84" width="22" height="48" rx="11" fill="#101820" />
          <circle
            cx="201"
            cy="98"
            r="7"
            fill={signal === "red" ? "#FF4A3A" : "#35424D"}
            style={{
              filter: signal === "red" ? "drop-shadow(0 0 5px rgba(255,74,58,.9))" : "none",
              transition: "fill .25s",
            }}
          />
          <circle
            cx="201"
            cy="118"
            r="7"
            fill={signal === "green" ? "#2FD070" : "#35424D"}
            style={{
              filter: signal === "green" ? "drop-shadow(0 0 5px rgba(47,208,112,.9))" : "none",
              transition: "fill .25s",
            }}
          />

          {/* the train, seen from above: one loco, two coaches */}
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              ref={(el) => {
                unitRefs.current[i] = el;
              }}
              transform="translate(-80 160)"
            >
              {i === 0 ? (
                <>
                  <path
                    d="M-27 -8 H17 Q27 -8 27 -3 V3 Q27 8 17 8 H-27 Z"
                    fill="#12407A"
                    stroke="#101820"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <rect x="-25" y="-6.6" width="42" height="1.2" fill="#F4C20D" />
                  <rect x="-25" y="5.4" width="42" height="1.2" fill="#F4C20D" />
                  <rect x="-22" y="-3.5" width="9" height="7" rx="1" fill="#0B2E5C" />
                  <path d="M-3 -5.5 L5 0 L-3 5.5 L-11 0 Z" fill="none" stroke="#DCE6F2" strokeWidth="1.4" strokeLinejoin="round" />
                  <rect x="3" y="-6" width="2" height="12" rx="1" fill="#0B2E5C" />
                  <path d="M19 -5 Q23.5 -4 23.5 0 Q23.5 4 19 5 Z" fill="#DCE6F2" />
                  <rect x="25" y="-6.5" width="2" height="3" fill="#FFF2B0" />
                  <rect x="25" y="3.5" width="2" height="3" fill="#FFF2B0" />
                  <rect x="-31" y="-1.5" width="4" height="3" fill="#101820" />
                </>
              ) : (
                <>
                  <rect x="-27" y="-8" width="54" height="16" rx="3" fill="#12407A" stroke="#101820" strokeWidth="2" />
                  <rect x="-25" y="-6.6" width="50" height="1.2" fill="#F4C20D" />
                  <rect x="-25" y="5.4" width="50" height="1.2" fill="#F4C20D" />
                  {[0, 1, 2].map((j) => (
                    <rect key={j} x={-19 + j * 14} y="-3" width="8" height="6" rx="1" fill="#0B2E5C" />
                  ))}
                  <rect x="27" y="-1.5" width="4" height="3" fill="#101820" />
                  <rect x="-31" y="-1.5" width="4" height="3" fill="#101820" />
                </>
              )}
            </g>
          ))}
        </svg>

        {/* platform signs: real buttons laid over the drawing */}
        <div
          className="lr-psigns"
          role="radiogroup"
          aria-label="Choose a platform"
          ref={groupRef}
          onKeyDown={onKey}
        >
          {ORDER.map((k) => (
            <button
              key={k}
              data-r={k}
              role="radio"
              aria-checked={target === k}
              tabIndex={target === k ? 0 : -1}
              className={"lr-psign" + (target === k ? " on" : "")}
              style={{ left: "75.2%", top: `${((ROUTES[k].y + 58) / 350) * 100}%` }}
              onClick={() => choose(k)}
            >
              {ROUTES[k].sign}
            </button>
          ))}
        </div>
      </div>

      <div className="lr-plan-info" aria-live="polite">
        <span className="lr-status">
          <i className={phase === "arrived" ? "ok" : "go"} />
          {phase === "arrived" ? "At the platform" : "Arriving"}
        </span>
        <div className="lr-swap" key={target}>
          <h3>{info.title}</h3>
          <p>{info.text}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
function Chevron({ dir }: { dir: "left" | "right" | "up" }) {
  const rot = dir === "left" ? 180 : dir === "up" ? -90 : 0;
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `rotate(${rot}deg)` }}
      aria-hidden="true"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function Bogies() {
  return (
    <div className="lr-bogies" aria-hidden="true">
      <span className="lr-bogie">
        <i />
        <i />
      </span>
      <span className="lr-bogie">
        <i />
        <i />
      </span>
    </div>
  );
}

function Sign({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="lr-sign">
      <span>{children}</span>
    </h2>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function LaraRailwayPage() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const [stamped, setStamped] = useState(false);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [lb, setLb] = useState<number | null>(null);
  const [carIdx, setCarIdx] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });
  const scrollerRef = useRef<HTMLDivElement>(null);

  /* smooth anchor scrolling for the rail */
  useEffect(() => {
    const el = document.documentElement;
    const prev = el.style.scrollBehavior;
    el.style.scrollBehavior = "smooth";
    return () => {
      el.style.scrollBehavior = prev;
    };
  }, []);

  /* scroll progress drives the train */
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(
          max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
        );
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

  /* which station are we at */
  useEffect(() => {
    const els = STATIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const i = STATIONS.findIndex((s) => s.id === e.target.id);
          if (i > -1) setActive(i);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* signal lamps switch on when their column arrives */
  useEffect(() => {
    const cols = document.querySelectorAll<HTMLElement>(".lr-col");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            window.setTimeout(
              () => e.target.classList.add("lit"),
              e.target.getAttribute("data-side") === "fix" ? 450 : 0
            );
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    cols.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  /* lightbox keys + scroll lock */
  useEffect(() => {
    if (lb === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLb(null);
      if (e.key === "ArrowRight") setLb((i) => (i === null ? i : (i + 1) % screens.length));
      if (e.key === "ArrowLeft")
        setLb((i) => (i === null ? i : (i - 1 + screens.length) % screens.length));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lb]);

  const slide = useCallback((dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const cars = Array.from(el.querySelectorAll<HTMLElement>(".lr-car"));
    const base = (cars[0]?.offsetParent as HTMLElement | null)?.offsetLeft ?? 0;
    const offs = cars.map((c) => c.offsetLeft + base);
    const cur = el.scrollLeft;
    const left =
      dir > 0
        ? offs.find((o) => o > cur + 8) ?? el.scrollWidth
        : [...offs].reverse().find((o) => o < cur - 8) ?? 0;
    el.scrollTo({ left, behavior: "smooth" });
  }, []);

  const onScroller = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const cars = Array.from(el.querySelectorAll<HTMLElement>(".lr-car"));
    const base = (cars[0]?.offsetParent as HTMLElement | null)?.offsetLeft ?? 0;
    let best = 0;
    let bd = Infinity;
    cars.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft + base - el.scrollLeft);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    setCarIdx(best);
    setEnds({
      start: el.scrollLeft < 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  };

  /* barcode bars derived from the title so the ticket is unique */
  const bars = useMemo(() => {
    const src = (project.title + "06 LRW").toUpperCase();
    return Array.from({ length: 30 }, (_, i) => {
      const code = src.charCodeAt(i % src.length);
      return { w: 1 + (code % 3), gap: 1 + ((code >> 2) % 2) };
    });
  }, []);

  const railClass = "lr-rail" + (active === STATIONS.length - 1 ? " onblue" : "");

  return (
    <div className={`lr ${display.variable} ${body.variable}`}>
      <style>{css}</style>

      {/* top bar */}
      <header className="lr-top">
        <Link href={BACK_HREF} className="lr-back">
          <Chevron dir="left" />
          <span>Portfolio</span>
        </Link>
        <span className="lr-top-title">{project.title}</span>
        <i className="lr-top-bar" style={{ width: `${progress * 100}%` }} />
      </header>

      {/* the line: fixed rail with a train that follows scroll */}
      <nav className={railClass} aria-label="Page sections">
        <div className="lr-rail-line" />
        {STATIONS.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={"lr-stop" + (active === i ? " on" : "")}
            style={{ top: `${(i / (STATIONS.length - 1)) * 100}%` }}
            aria-label={s.label}
            aria-current={active === i ? "true" : undefined}
          >
            <span className="lr-dot" />
            <span className="lr-lab">{s.label}</span>
          </a>
        ))}
        <div className="lr-train" style={{ top: `${progress * 100}%` }} aria-hidden="true">
          <i />
        </div>
      </nav>

      <main>
        {/* ------------------------------ Departure ------------------------------ */}
        <section id="departure" className="lr-sec lr-hero">
          <div className="lr-in">
            <h1 className="lr-h1">{project.title}</h1>
            <div className="lr-hero-row">
              <p className="lr-hero-lede">{project.statLabel}</p>
              <p className="lr-hint">Pick a platform to send the train there.</p>
            </div>
            <TrackPlan />
          </div>
        </section>

        {/* ------------------------------ Overview ------------------------------ */}
        <section id="overview" className="lr-sec">
          <div className="lr-in lr-overview">
            <div>
              <Sign>Overview</Sign>
              <p className="lr-lede">{project.overview}</p>
            </div>

            <div className="lr-ticket-wrap">
              <div className="lr-ticket">
                <div className="lr-ticket-main">
                  <p className="lr-ticket-title">{project.title}</p>
                  <dl className="lr-ticket-grid">
                    <div>
                      <dt>Category</dt>
                      <dd>{project.info.category}</dd>
                    </div>
                    <div>
                      <dt>Client</dt>
                      <dd>{project.info.client}</dd>
                    </div>
                    <div>
                      <dt>Duration</dt>
                      <dd>{project.info.duration}</dd>
                    </div>
                    <div>
                      <dt>My role</dt>
                      <dd>{project.info.role}</dd>
                    </div>
                  </dl>
                </div>
                <div className="lr-ticket-stub">
                  <div className="lr-bars" aria-hidden="true">
                    {bars.map((b, i) => (
                      <i key={i} style={{ width: b.w, marginRight: b.gap }} />
                    ))}
                  </div>
                  <button
                    className="lr-validate"
                    onClick={() => setStamped((s) => !s)}
                    aria-pressed={stamped}
                  >
                    {stamped ? "Undo stamp" : "Validate ticket"}
                  </button>
                </div>
                <span className={"lr-stamp" + (stamped ? " on" : "")} aria-hidden="true">
                  Validated
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------ Screens ------------------------------ */}
        <section id="screens" className="lr-sec">
          <div className="lr-in">
            <Sign>Screens</Sign>
            <p className="lr-sub">
              Each carriage carries one screenshot. Select one to see it full size.
            </p>

            <div
              className="lr-scroller"
              ref={scrollerRef}
              onScroll={onScroller}
              tabIndex={0}
              aria-label="Screenshots, laid out as the carriages of a train"
            >
              <div className="lr-consist">
                {/* locomotive */}
                <div className="lr-unit lr-loco" aria-hidden="true">
                  <div className="lr-roof">
                    <svg className="lr-panto" viewBox="0 0 80 30" fill="none">
                      <path d="M16 30 L32 8 H52 M52 8 L66 30" stroke="#101820" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                      <path d="M26 30 L36 14" stroke="#101820" strokeWidth="2" strokeLinecap="round" />
                      <rect x="22" y="2" width="42" height="5" rx="2.5" fill="#101820" />
                    </svg>
                  </div>
                  <div className="lr-cbody">
                    <span className="lr-shell">
                      <span className="lr-cab" />
                      <span className="lr-headlight" />
                      <span className="lr-louvres" />
                      <span className="lr-plate">06</span>
                    </span>
                  </div>
                  <div className="lr-skirt" />
                  <Bogies />
                </div>

                {screens.map((s, i) => (
                  <figure className="lr-unit lr-car" key={s.src}>
                    <div className="lr-roof" />
                    <div className="lr-cbody">
                      <span className="lr-door" aria-hidden="true" />
                      <button
                        className="lr-win"
                        onClick={() => setLb(i)}
                        aria-label={`Open ${s.caption} full size`}
                      >
                        {failed[i] ? (
                          <span className="lr-ph">
                            <strong>Screenshot goes here</strong>
                            <span>{s.src}</span>
                          </span>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={s.src}
                            alt={s.caption}
                            loading="lazy"
                            onError={() => setFailed((f) => ({ ...f, [i]: true }))}
                          />
                        )}
                      </button>
                      <span className="lr-door" aria-hidden="true" />
                    </div>
                    <figcaption className="lr-skirt">
                      <span>{s.caption}</span>
                      <span>
                        {i + 1} of {screens.length}
                      </span>
                    </figcaption>
                    <Bogies />
                  </figure>
                ))}
              </div>
            </div>

            <div className="lr-ctrl">
              <button
                className="lr-round"
                onClick={() => slide(-1)}
                disabled={ends.start}
                aria-label="Previous carriage"
              >
                <Chevron dir="left" />
              </button>
              <button
                className="lr-round"
                onClick={() => slide(1)}
                disabled={ends.end}
                aria-label="Next carriage"
              >
                <Chevron dir="right" />
              </button>
              <span className="lr-count">
                {carIdx + 1} of {screens.length}
              </span>
            </div>
          </div>
        </section>

        {/* ------------------------------ Signals ------------------------------ */}
        <section id="signals" className="lr-sec">
          <div className="lr-in">
            <Sign>Problem and solution</Sign>
            <div className="lr-cols">
              <div className="lr-col" data-side="problem">
                <div className="lr-col-head">
                  <span className="lr-signal" aria-hidden="true">
                    <i className="lr-lamp red" />
                  </span>
                  <h3>The problem</h3>
                </div>
                <ul className="lr-list red">
                  {project.problem.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="lr-col" data-side="fix">
                <div className="lr-col-head">
                  <span className="lr-signal" aria-hidden="true">
                    <i className="lr-lamp green" />
                  </span>
                  <h3>What I built</h3>
                </div>
                <ul className="lr-list green">
                  {project.solution.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------ My line ------------------------------ */}
        <section id="role" className="lr-sec">
          <div className="lr-in">
            <Sign>My line</Sign>
            <p className="lr-sub">
              My part of a two-person project, with no design file to work from.
            </p>
            <div className="lr-roles">
              {roles.map((r) => (
                <div className="lr-role" key={r.badge}>
                  <div className="lr-roundel" aria-hidden="true">
                    <span>{r.badge}</span>
                  </div>
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ------------------------------ Stack ------------------------------ */}
        <section id="stack" className="lr-sec">
          <div className="lr-in">
            <Sign>Stack</Sign>
            <ul className="lr-chips">
              {project.technologies.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------ Terminus ------------------------------ */}
        <section id="terminus" className="lr-sec lr-term">
          <div className="lr-in">
            <p className="lr-term-stat">{project.stat}</p>
            <p className="lr-term-label">{project.statLabel}</p>
            <p className="lr-term-text">{project.impact}</p>

            <div className="lr-term-actions">
              <Link href={BACK_HREF} className="lr-btn solid">
                <Chevron dir="left" />
                Back to portfolio
              </Link>
              <button
                className="lr-btn ghost"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                <Chevron dir="up" />
                Back to top
              </button>
            </div>

            <div className="lr-buffer" aria-hidden="true">
              <i />
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------ Lightbox ------------------------------ */}
      {lb !== null && (
        <div
          className="lr-lb"
          role="dialog"
          aria-modal="true"
          aria-label={screens[lb].caption}
          onClick={() => setLb(null)}
        >
          <button
            className="lr-lb-close"
            onClick={() => setLb(null)}
            aria-label="Close"
          >
            Close
          </button>
          <button
            className="lr-round lr-lb-prev"
            onClick={(e) => {
              e.stopPropagation();
              setLb((lb - 1 + screens.length) % screens.length);
            }}
            aria-label="Previous screenshot"
          >
            <Chevron dir="left" />
          </button>
          <div className="lr-lb-stage" onClick={(e) => e.stopPropagation()}>
            {failed[lb] ? (
              <span className="lr-ph lr-ph-lg">
                <strong>Screenshot goes here</strong>
                <span>{screens[lb].src}</span>
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={screens[lb].src} alt={screens[lb].caption} />
            )}
            <p>
              {screens[lb].caption}, {lb + 1} of {screens.length}
            </p>
          </div>
          <button
            className="lr-round lr-lb-next"
            onClick={(e) => {
              e.stopPropagation();
              setLb((lb + 1) % screens.length);
            }}
            aria-label="Next screenshot"
          >
            <Chevron dir="right" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Styles (scoped with the lr- prefix, no Tailwind needed)            */
/* ------------------------------------------------------------------ */
const css = `
.lr{
  --ground:#E3E6E7; --card:#F4F6F6; --ink:#101820; --mute:#55616B;
  --blue:#12407A; --yellow:#F4C20D; --red:#D32F2F; --green:#1F9D55;
  --board:#0A1522; --flap:#FFB52E; --edge:#9AA6AE;
  --rc:var(--ink);
  background:var(--ground); color:var(--ink);
  font-family:var(--lr-body),system-ui,sans-serif; font-size:17px; line-height:1.55;
  min-height:100vh; overflow-x:clip;
}
.lr *,.lr *::before,.lr *::after{box-sizing:border-box}
.lr h1,.lr h2,.lr h3,.lr p,.lr ul,.lr dl,.lr dd,.lr figure{margin:0;padding:0}
.lr ul{list-style:none}
.lr button{font:inherit;color:inherit}
.lr a{color:inherit}
.lr :focus-visible{outline:3px solid var(--blue);outline-offset:3px}

/* top bar */
.lr-top{position:fixed;inset:0 0 auto 0;height:52px;z-index:40;display:flex;align-items:center;justify-content:space-between;padding:0 20px;background:rgba(227,230,231,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(16,24,32,.12)}
.lr-back{display:inline-flex;align-items:center;gap:6px;text-decoration:none;font-weight:600;font-size:15px;padding:6px 10px 6px 4px;border-radius:6px}
.lr-back:hover{background:rgba(16,24,32,.08)}
.lr-top-title{font-family:var(--lr-display);font-weight:600;font-size:20px;color:var(--mute)}
.lr-top-bar{position:absolute;left:0;bottom:-1px;height:3px;background:var(--yellow);transition:width .1s linear}

/* rail */
.lr-rail{display:none}
@media (min-width:1024px){
  .lr-rail{display:block;position:fixed;left:36px;top:18vh;height:64vh;width:18px;z-index:30;--rc:var(--ink)}
  .lr-rail.onblue{--rc:#fff}
}
.lr-rail-line{position:absolute;left:0;right:0;top:0;bottom:0;border-left:2px solid var(--rc);border-right:2px solid var(--rc);opacity:.5;transition:border-color .4s}
.lr-rail-line::before{content:"";position:absolute;left:-6px;right:-6px;top:0;bottom:0;background:repeating-linear-gradient(to bottom,var(--rc) 0 2px,transparent 2px 10px);opacity:.55}
.lr-stop{position:absolute;left:50%;width:18px;height:18px;margin:-9px 0 0 -9px;display:block;text-decoration:none;z-index:2}
.lr-dot{position:absolute;inset:0;border-radius:50%;background:var(--ground);border:3px solid var(--rc);transition:background .25s,transform .25s,border-color .4s}
.lr-rail.onblue .lr-dot{background:var(--blue)}
.lr-stop.on .lr-dot{background:var(--yellow);border-color:var(--ink);transform:scale(1.25)}
.lr-lab{position:absolute;left:30px;top:50%;transform:translate(-6px,-50%);white-space:nowrap;background:var(--ink);color:#fff;font-size:13px;font-weight:600;padding:4px 10px;border-radius:4px;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}
.lr-stop:hover .lr-lab,.lr-stop:focus-visible .lr-lab,.lr-stop.on .lr-lab{opacity:1;transform:translate(0,-50%)}
.lr-rail.onblue .lr-lab{background:#fff;color:var(--ink)}
.lr-train{position:absolute;left:50%;width:14px;height:30px;margin:-15px 0 0 -7px;z-index:3;background:var(--blue);border:2px solid var(--ink);border-radius:5px 5px 3px 3px;transition:top .12s linear;pointer-events:none}
.lr-train i{position:absolute;left:50%;top:3px;width:6px;height:5px;margin-left:-3px;background:var(--yellow);border-radius:1px}
.lr-rail.onblue .lr-train{border-color:#fff;background:var(--yellow)}

/* layout */
.lr-sec{padding:104px 20px}
.lr-in{max-width:1120px;margin:0 auto}
@media (min-width:1024px){.lr-sec{padding:120px 48px 120px 120px}}

/* sign headings */
.lr-sign{display:inline-block;font-family:var(--lr-display);font-weight:700;font-size:clamp(30px,4.2vw,46px);line-height:1;background:var(--blue);color:#fff;padding:.2em .5em .16em;border-radius:3px;box-shadow:inset 0 -6px 0 var(--yellow);padding-bottom:.32em;margin-bottom:28px}
.lr-sub{max-width:56ch;color:var(--mute);margin:-8px 0 36px}

/* hero */
.lr-hero{padding-top:104px;padding-bottom:88px}
.lr-h1{font-family:var(--lr-display);font-weight:700;font-size:clamp(48px,12.6vw,152px);line-height:.88;letter-spacing:-.012em}
.lr-hero-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px 32px;margin-top:22px}
.lr-hero-lede{font-size:clamp(19px,2vw,24px);font-weight:500;max-width:30em;line-height:1.35}
.lr-hint{color:var(--mute);font-size:15px}

/* track plan */
.lr-planCard{margin-top:34px;background:var(--card);border:1.5px solid var(--edge);border-radius:14px;overflow:hidden;box-shadow:0 26px 40px -30px rgba(16,24,32,.5)}
.lr-plan{position:relative;aspect-ratio:1000/350;container-type:inline-size;background-image:linear-gradient(rgba(16,24,32,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(16,24,32,.05) 1px,transparent 1px);background-size:32px 32px}
.lr-plan-svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.lr-lit{fill:none;stroke:var(--yellow);stroke-width:6;stroke-dasharray:1;animation:lr-draw .8s ease-out}
@keyframes lr-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.lr-pt{transition:transform .4s cubic-bezier(.3,1.5,.5,1)}
.lr-psigns{position:absolute;inset:0;pointer-events:none}
.lr-psign{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;font-family:var(--lr-display);font-weight:700;font-size:clamp(13px,2.7cqw,26px);line-height:1;white-space:nowrap;padding:.22em .6em .42em;border:0;border-radius:3px;background:var(--blue);color:#fff;box-shadow:inset 0 -.2em 0 var(--yellow);cursor:pointer;transition:background .2s,color .2s,box-shadow .2s,transform .2s}
.lr-psign:hover{transform:translate(-50%,calc(-50% - 2px))}
.lr-psign.on{background:var(--yellow);color:var(--ink);box-shadow:inset 0 -.2em 0 var(--blue)}
.lr-plan-info{display:grid;grid-template-columns:1fr;gap:10px 28px;align-items:start;padding:20px 24px 24px;border-top:2px dashed var(--edge);min-height:132px}
@media (min-width:720px){.lr-plan-info{grid-template-columns:190px 1fr;min-height:112px}}
.lr-status{display:inline-flex;align-items:center;gap:9px;font-weight:600;font-size:14px;padding-top:4px}
.lr-status i{width:11px;height:11px;border-radius:50%;background:var(--green);box-shadow:0 0 0 3px rgba(31,157,85,.25)}
.lr-status i.go{background:var(--yellow);box-shadow:0 0 0 3px rgba(244,194,13,.3);animation:lr-pulse 1s ease-in-out infinite}
@keyframes lr-pulse{50%{transform:scale(.7)}}
.lr-swap{animation:lr-rise .35s ease-out}
@keyframes lr-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.lr-swap h3{font-family:var(--lr-display);font-weight:700;font-size:30px;line-height:1;margin-bottom:6px}
.lr-swap p{max-width:52ch;color:var(--mute)}

/* buttons */
.lr-btn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:6px;border:2px solid var(--ink);background:transparent;font-weight:600;font-size:15px;text-decoration:none;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.lr-btn:hover{background:var(--ink);color:#fff}
.lr-btn.solid{background:var(--yellow);border-color:var(--yellow);color:var(--ink)}
.lr-btn.solid:hover{background:#fff;border-color:#fff;color:var(--ink)}
.lr-btn.ghost{border-color:rgba(255,255,255,.7);color:#fff}
.lr-btn.ghost:hover{background:#fff;color:var(--blue)}
.lr-round{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:50%;border:2px solid var(--ink);background:transparent;cursor:pointer;transition:background .2s,color .2s,opacity .2s}
.lr-round:hover:not(:disabled){background:var(--ink);color:#fff}
.lr-round:disabled{opacity:.3;cursor:default}

/* overview + ticket */
.lr-overview{display:grid;gap:56px;align-items:start}
@media (min-width:980px){.lr-overview{grid-template-columns:1.1fr 1fr;gap:72px}}
.lr-lede{font-size:clamp(21px,2.3vw,28px);line-height:1.42;font-weight:500;max-width:34em}
.lr-ticket-wrap{padding:6px}
.lr-ticket{position:relative;display:grid;grid-template-columns:1fr;background:var(--card);border:1.5px solid var(--edge);border-radius:14px;box-shadow:0 22px 34px -22px rgba(16,24,32,.45)}
.lr-ticket-main{padding:26px 26px 24px}
.lr-ticket-title{font-family:var(--lr-display);font-weight:700;font-size:34px;line-height:1;color:var(--blue);margin-bottom:22px}
.lr-ticket-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px 16px}
.lr-ticket-grid dt{font-size:13px;color:var(--mute);margin-bottom:2px}
.lr-ticket-grid dd{font-weight:600;line-height:1.3}
.lr-ticket-stub{border-top:2px dashed var(--edge);padding:20px 26px 22px;display:flex;flex-direction:column;gap:16px;align-items:flex-start}
.lr-bars{display:flex;height:44px;align-items:stretch}
.lr-bars i{display:block;background:var(--ink)}
.lr-validate{padding:9px 14px;border-radius:6px;border:2px solid var(--blue);background:transparent;color:var(--blue);font-weight:600;font-size:14px;cursor:pointer;transition:background .2s,color .2s}
.lr-validate:hover{background:var(--blue);color:#fff}
.lr-stamp{position:absolute;right:22px;top:20px;border:4px solid var(--red);color:var(--red);border-radius:8px;padding:2px 14px 0;font-family:var(--lr-display);font-weight:700;font-size:34px;line-height:1.1;transform:rotate(-11deg) scale(2.4);opacity:0;pointer-events:none;transition:transform .28s cubic-bezier(.2,1.4,.4,1),opacity .15s;mix-blend-mode:multiply}
.lr-stamp.on{opacity:.88;transform:rotate(-11deg) scale(1)}
@media (min-width:560px){
  .lr-ticket{grid-template-columns:1fr 168px}
  .lr-ticket-stub{border-top:0;border-left:2px dashed var(--edge);justify-content:space-between;padding:26px 18px}
  .lr-ticket::before,.lr-ticket::after{content:"";position:absolute;right:157px;width:22px;height:22px;border-radius:50%;background:var(--ground);border:1.5px solid var(--edge)}
  .lr-ticket::before{top:-12px;clip-path:inset(50% 0 0 0)}
  .lr-ticket::after{bottom:-12px;clip-path:inset(0 0 50% 0)}
}

/* the train on the Screens section */
.lr-scroller{position:relative;overflow-x:auto;scroll-snap-type:x mandatory;padding:44px 2px 16px;scrollbar-width:thin;scrollbar-color:var(--blue) transparent}
.lr-consist{position:relative;display:flex;gap:44px;width:max-content;padding-right:44px}
.lr-consist::after{content:"";position:absolute;left:-2px;right:0;bottom:0;height:16px;background:linear-gradient(var(--ink),var(--ink)) top/100% 4px no-repeat,repeating-linear-gradient(90deg,#78858F 0 10px,transparent 10px 26px) bottom/100% 8px no-repeat}
.lr-unit{position:relative;flex:none;padding-bottom:36px;scroll-snap-align:start}
.lr-car{width:min(84vw,620px)}
.lr-loco{width:min(56vw,330px);display:flex;flex-direction:column}
.lr-roof{position:relative;z-index:1;height:16px;margin:0 12px;background:#0B2E5C;border-radius:18px 18px 0 0}
.lr-roof::before,.lr-roof::after{content:"";position:absolute;top:-5px;width:15%;height:6px;border-radius:3px 3px 0 0;background:#0B2E5C}
.lr-roof::before{left:18%}
.lr-roof::after{right:18%}
.lr-loco .lr-roof::before,.lr-loco .lr-roof::after{display:none}
.lr-panto{position:absolute;left:38%;bottom:100%;width:78px;height:30px;overflow:visible}
.lr-cbody{position:relative;z-index:1;display:flex;gap:10px;padding:12px;background:var(--blue);border-bottom:6px solid var(--yellow);box-shadow:inset 0 3px 0 rgba(255,255,255,.14)}
.lr-unit:not(:last-child) .lr-cbody::after{content:"";position:absolute;left:100%;top:14%;bottom:14%;width:44px;border-radius:3px;background:repeating-linear-gradient(90deg,#08203F 0 3px,#173F72 3px 7px);box-shadow:inset 0 2px 0 rgba(255,255,255,.12)}
.lr-door{position:relative;flex:0 0 clamp(26px,8%,46px);border-radius:4px;background:linear-gradient(#DCE6F2,#DCE6F2) 50% 12%/58% 38% no-repeat,#0B2E5C;box-shadow:inset 0 0 0 2px rgba(255,255,255,.28)}
.lr-door::after{content:"";position:absolute;left:50%;top:58%;width:3px;height:16%;margin-left:-1.5px;border-radius:2px;background:var(--yellow)}
.lr-win{position:relative;display:block;flex:1;min-width:0;aspect-ratio:16/10;padding:0;border:3px solid #fff;border-radius:10px;overflow:hidden;background:#0C1B2E;cursor:zoom-in}
.lr-win img{display:block;width:100%;height:100%;object-fit:cover;object-position:top left;transition:transform .5s ease}
.lr-win:hover img{transform:scale(1.03)}
.lr-skirt{position:relative;z-index:1;display:flex;justify-content:space-between;gap:12px;min-height:36px;padding:8px 18px 10px;background:var(--ink);color:#fff;font-size:14px;font-weight:500;border-radius:0 0 10px 10px}
.lr-unit:not(:last-child) .lr-skirt::after{content:"";position:absolute;left:100%;top:50%;width:44px;height:8px;margin-top:-4px;background:#5A6670;border-left:5px solid #2B3640;border-right:5px solid #2B3640}
.lr-bogies{position:absolute;left:0;right:0;bottom:14px;z-index:0;display:flex;justify-content:space-around;padding:0 4%;pointer-events:none}
.lr-bogie{position:relative;display:flex;gap:40px}
.lr-bogie::before{content:"";position:absolute;left:10px;right:10px;top:9px;height:12px;border-radius:3px;background:#2A3641}
.lr-bogie i{position:relative;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle,#A8B3BB 0 3px,#3A4853 4px 8px,var(--ink) 9px)}
/* locomotive */
.lr-loco .lr-cbody{flex:1;padding:0;background:none;border-bottom:0;box-shadow:none}
.lr-shell{position:absolute;inset:0;background:linear-gradient(to top,var(--yellow) 0 6px,var(--blue) 6px);clip-path:polygon(0 38%,14% 0,100% 0,100% 100%,0 100%)}
.lr-cab{position:absolute;left:12%;top:14%;width:26%;height:40%;clip-path:polygon(0 34%,34% 0,100% 0,100% 100%,0 100%);background:linear-gradient(115deg,rgba(255,255,255,.7) 0 26%,transparent 26% 40%,rgba(255,255,255,.28) 40% 48%,transparent 48%),#9FC3E6}
.lr-headlight{position:absolute;left:5%;bottom:22%;width:12px;height:12px;border-radius:50%;background:#FFF3B8;box-shadow:0 0 0 3px rgba(255,255,255,.25),0 0 16px 4px rgba(255,243,184,.55)}
.lr-louvres{position:absolute;left:44%;right:22%;top:22%;bottom:30%;border-radius:3px;background:repeating-linear-gradient(90deg,rgba(0,0,0,.3) 0 3px,transparent 3px 9px)}
.lr-plate{position:absolute;right:7%;top:14%;padding:1px 8px 0;background:#fff;color:var(--ink);border:2px solid var(--ink);border-radius:3px;font-family:var(--lr-display);font-weight:700;font-size:22px;line-height:1.2}
.lr-ph{position:absolute;inset:0;display:grid;place-content:center;gap:6px;text-align:center;padding:16px;color:#C6D4E3;font-size:14px;background:repeating-linear-gradient(135deg,#0F2744 0 14px,#12304F 14px 28px)}
.lr-ph strong{font-family:var(--lr-display);font-size:26px;font-weight:600;color:#fff}
.lr-ctrl{display:flex;align-items:center;gap:12px;margin-top:6px}
.lr-count{margin-left:6px;color:var(--mute);font-size:15px;font-variant-numeric:tabular-nums}

/* signals */
.lr-cols{display:grid;gap:56px}
@media (min-width:900px){.lr-cols{grid-template-columns:1fr 1fr;gap:72px}}
.lr-col-head{display:flex;align-items:center;gap:16px;margin-bottom:26px}
.lr-col-head h3{font-family:var(--lr-display);font-weight:700;font-size:32px;line-height:1}
.lr-signal{display:inline-flex;padding:6px;background:var(--ink);border-radius:20px}
.lr-lamp{display:block;width:24px;height:24px;border-radius:50%;background:#35424D;transition:background .6s,box-shadow .6s}
.lr-col.lit .lr-lamp.red{background:var(--red);box-shadow:0 0 0 5px rgba(211,47,47,.22),0 0 24px 6px rgba(211,47,47,.55)}
.lr-col.lit .lr-lamp.green{background:var(--green);box-shadow:0 0 0 5px rgba(31,157,85,.22),0 0 24px 6px rgba(31,157,85,.55)}
.lr-list li{padding:2px 0 2px 18px;margin-bottom:20px;border-left:4px solid var(--edge);transition:border-color .6s}
.lr-col.lit .lr-list.red li{border-left-color:var(--red)}
.lr-col.lit .lr-list.green li{border-left-color:var(--green)}

/* roles */
.lr-roles{border-top:1.5px solid var(--edge)}
.lr-role{display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:center;padding:28px 0;border-bottom:1.5px solid var(--edge)}
.lr-role h3{font-family:var(--lr-display);font-weight:700;font-size:28px;line-height:1.05;margin-bottom:6px}
.lr-role p{color:var(--mute);max-width:52ch}
.lr-roundel{position:relative;width:84px;height:84px;margin:0 12px}
.lr-roundel::before{content:"";position:absolute;inset:0;border-radius:50%;border:10px solid var(--blue)}
.lr-roundel span{position:absolute;left:-12px;right:-12px;top:50%;transform:translateY(-50%);height:28px;display:grid;place-items:center;background:var(--blue);color:#fff;font-family:var(--lr-display);font-weight:600;font-size:19px;border-radius:2px}
.lr-role:hover .lr-roundel::before{border-color:var(--red)}

/* stack */
.lr-chips{display:flex;flex-wrap:wrap;gap:14px}
.lr-chips li{font-family:var(--lr-display);font-weight:700;font-size:28px;line-height:1;background:var(--blue);color:#fff;padding:12px 20px 14px;border-radius:3px;box-shadow:inset 0 -6px 0 var(--yellow);transition:transform .2s,box-shadow .2s;cursor:default}
.lr-chips li:hover{transform:translateY(-4px);box-shadow:inset 0 -10px 0 var(--yellow)}

/* terminus */
.lr-term{background:var(--blue);color:#fff;padding-bottom:0}
.lr-term-stat{font-family:var(--lr-display);font-weight:700;font-size:clamp(84px,21vw,260px);line-height:.85;letter-spacing:-.01em}
.lr-term-label{font-family:var(--lr-display);font-weight:600;font-size:clamp(22px,3vw,32px);color:var(--yellow);margin:10px 0 36px}
.lr-term-text{max-width:42ch;font-size:20px;line-height:1.5;color:#DCE6F2;margin-bottom:36px}
.lr-term-actions{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:96px}
.lr-term .lr-btn:focus-visible{outline-color:#fff}
.lr-buffer{position:relative;height:30px;margin:0 -20px;background:repeating-linear-gradient(to right,#fff 0 3px,transparent 3px 14px) bottom/100% 4px no-repeat}
.lr-buffer::before{content:"";position:absolute;inset:auto 0 0 0;height:4px;background:rgba(255,255,255,.9)}
.lr-buffer i{position:absolute;right:8%;bottom:4px;width:44px;height:26px;background:var(--red);border:3px solid #fff;border-bottom:0;border-radius:4px 4px 0 0}
@media (min-width:1024px){.lr-buffer{margin:0 -48px 0 -120px}}

/* lightbox */
.lr-lb{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;gap:18px;padding:60px 16px 24px;background:rgba(8,16,26,.94);animation:lr-fade .18s ease-out}
@keyframes lr-fade{from{opacity:0}to{opacity:1}}
.lr-lb-stage{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:min(1200px,86vw)}
.lr-lb-stage img{display:block;max-width:100%;max-height:78vh;border-radius:8px;border:3px solid #fff;background:#fff}
.lr-lb-stage p{color:#C6D4E3;font-size:15px}
.lr-lb .lr-round{border-color:#fff;color:#fff;flex:none}
.lr-lb .lr-round:hover:not(:disabled){background:#fff;color:var(--ink)}
.lr-lb-close{position:absolute;top:14px;right:16px;padding:8px 14px;border-radius:6px;border:2px solid #fff;background:transparent;color:#fff;font-weight:600;cursor:pointer}
.lr-lb-close:hover{background:#fff;color:var(--ink)}
.lr-lb :focus-visible{outline-color:#fff}
.lr-ph-lg{position:relative;width:min(80vw,900px);aspect-ratio:16/10;border-radius:8px}
@media (max-width:640px){
  .lr-lb{flex-wrap:wrap;align-content:center}
  .lr-lb-stage{order:-1;max-width:100%}
}

@media (prefers-reduced-motion:reduce){
  .lr *,.lr *::before,.lr *::after{transition:none!important;animation:none!important}
}
`;