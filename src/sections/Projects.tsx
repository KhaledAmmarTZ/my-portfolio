"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import Button from "@/components/ui/Button";
import { isPublished, projects, type Project } from "@/data/projects";

/* ------------------------------------------------------------------ */
/*  Edit these                                                         */
/* ------------------------------------------------------------------ */

/** Cards visible per row at once: wide desktop, desktop, tablet, phone (a peek of the next one shows). */
const PER_VIEW = { xl: 5, lg: 4, md: 3, sm: 2.2 };

/**
 * A row only loops endlessly when it has more projects than fit on screen
 * (cards visible + 1), otherwise the same project would show twice at once.
 * Rows with fewer projects stay still, or just slide to the end when they overflow.
 * Set this to true to force the endless loop anyway, repeats included.
 */
const ALLOW_REPEATS = false;

/** Auto-scroll speed in px per second (row 2 is a touch slower so they never feel locked). */
const SPEED_TOP = 44;
const SPEED_BOTTOM = 38;

/**
 * Which row a project goes in: the `row` set on it in projects.ts.
 * If a project has no `row`, it goes in row 1 when its role says "Design", and row 2 if not.
 */
const rowOf = (p: Project): 1 | 2 =>
  p.row ?? (/design/i.test(p.info.role) ? 1 : 2);

/** Where each project page lives. Anything missing falls back to /projects/<id>. */
const ROUTES: Record<number, string> = {
  3: "/projects/law",
  4: "/projects/dukan",
};
const hrefFor = (p: Project) => ROUTES[p.id] ?? `/projects/${p.id}`;

/* ------------------------------------------------------------------ */
/*  Tokens (same family as Skills / Achievement / Footer)              */
/* ------------------------------------------------------------------ */

const ACCENT = "#FF7A3D";
const HAIR = "color-mix(in srgb, var(--foreground) 16%, transparent)";
const BORDER = "var(--achievement-border, rgba(128,128,128,0.22))";
const CARD_BG =
  "var(--achievement-card, color-mix(in srgb, var(--foreground) 3%, var(--background)))";
const EDGE_FADE =
  "linear-gradient(to right, transparent, #000 5%, #000 95%, transparent)";

const MAX_THROW = 3200; // px/s, cap for flicks

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/*  Card                                                               */
/* ------------------------------------------------------------------ */

const CORNERS = [
  "left-2.5 top-2.5 border-l border-t",
  "right-2.5 top-2.5 border-r border-t",
  "left-2.5 bottom-2.5 border-l border-b",
  "right-2.5 bottom-2.5 border-r border-b",
];

const GithubIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor" className="h-4 w-4">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

const FigmaIcon = () => (
  <svg viewBox="0 0 38 57" aria-hidden="true" className="h-4 w-2.75">
    <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
    <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
    <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
    <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
    <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
  </svg>
);

function IconLink({
  href,
  label,
  hidden,
  children,
}: {
  href: string;
  label: string;
  hidden: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      tabIndex={hidden ? -1 : 0}
      aria-label={`${label} (opens in a new tab)`}
      title={label}
      className="flex h-8 w-8 items-center justify-center border text-foreground backdrop-blur-md transition-colors duration-300 hover:border-[#FF7A3D] hover:text-[#FF7A3D] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A3D]"
      style={{
        borderColor: BORDER,
        background: "color-mix(in srgb, var(--background) 72%, transparent)",
      }}
    >
      {children}
    </a>
  );
}

function Card({ project, hidden }: { project: Project; hidden: boolean }) {
  return (
    <div className="group relative flex w-full flex-col">
      {/* The whole card opens the project page. Icon links sit above it, so no link is nested in another. */}
      <Link
        href={hrefFor(project)}
        draggable={false}
        tabIndex={hidden ? -1 : 0}
        aria-label={`${project.title}, ${project.category}`}
        className="absolute inset-0 z-20 outline-none focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-[#FF7A3D]"
      />

      {/* Viewfinder corners close in on hover / focus */}
      {CORNERS.map((c) => (
        <span
          key={c}
          aria-hidden="true"
          className={`pointer-events-none absolute z-30 h-3 w-3 scale-150 border-[#FF7A3D] opacity-0 transition-[transform,opacity] duration-500 ease-out group-hover:scale-100 group-hover:opacity-100 group-has-focus-visible:scale-100 group-has-focus-visible:opacity-100 ${c}`}
        />
      ))}

      <div
        className="relative flex h-full flex-col overflow-hidden border"
        style={{ borderColor: BORDER, background: CARD_BG }}
      >
        {/* Accent outline that fades in on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 border border-[#FF7A3D] opacity-0 transition-opacity duration-300 group-hover:opacity-60 group-has-focus-visible:opacity-60"
        />

        {/* Cover */}
        <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt=""
            draggable={false}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <span
            className="absolute bottom-2 left-2 px-2 py-0.5 text-[11px] backdrop-blur-sm"
            style={{
              background: "color-mix(in srgb, var(--background) 82%, transparent)",
              color: "var(--foreground)",
            }}
          >
            {project.category}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <h3 className="text-base font-medium leading-tight tracking-tight sm:text-lg">
            <span
              className="bg-bottom-left bg-no-repeat pb-1 bg-size-[0%_1px] transition-[background-size] duration-500 group-hover:bg-size-[100%_1px]"
              style={{
                backgroundImage: `linear-gradient(${ACCENT}, ${ACCENT})`,
                WebkitBoxDecorationBreak: "clone",
                boxDecorationBreak: "clone",
              }}
            >
              {project.title}
            </span>
          </h3>

          <p className="mt-2 line-clamp-2 text-xs leading-5 opacity-60">
            {project.overview}
          </p>

          <div
            className="mt-auto flex items-center justify-between gap-3 border-t pt-3"
            style={{ borderColor: HAIR }}
          >
            <span className="min-w-0 truncate text-[11px] opacity-50">
              {project.statLabel ?? project.info.role}
            </span>

            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#FF7A3D] text-[#FF7A3D] transition-colors duration-300 group-hover:bg-[#FF7A3D] group-hover:text-[#0B0B0F]"
            >
              <span className="inline-block -rotate-45 text-base leading-none transition-transform duration-500 group-hover:rotate-0">
                →
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* GitHub / Figma, only when the project has them */}
      {(project.github || project.figma) && (
        <div className="absolute right-2 top-2 z-40 flex gap-1.5">
          {project.github && (
            <IconLink href={project.github} label={`${project.title} on GitHub`} hidden={hidden}>
              <GithubIcon />
            </IconLink>
          )}
          {project.figma && (
            <IconLink href={project.figma} label={`${project.title} on Figma`} hidden={hidden}>
              <FigmaIcon />
            </IconLink>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Row: an endless loop you can grab, throw and nudge                  */
/* ------------------------------------------------------------------ */

type Mode = "loop" | "slide" | "still";

type RowProps = {
  items: Project[];
  /** 1 = content flows left, -1 = content flows right */
  dir: 1 | -1;
  /** px per second */
  speed: number;
  /** index shown at the left edge on first paint */
  start: number;
  label: string;
  onMode?: (m: Mode) => void;
};

function Row({ items, dir, speed, start, label, onMode }: RowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);

  /* Everything the loop touches lives in a ref, so React never re-renders per frame.
     `off` is measured in cards, so a resize keeps the same cards on screen. */
  const s = useRef({
    off: start,
    vel: 0, // extra velocity in px/s from flicks, wheel and arrow keys
    k: 1, // 1 = full auto speed, eases toward ~0 while you hover
    hover: false,
    drag: false,
    visible: false,
    slot: 0,
    per: 3,
    loop: true,
    center: 0,
  });
  const [mode, setMode] = useState<Mode>("loop");
  const onModeRef = useRef(onMode);
  onModeRef.current = onMode;
  useEffect(() => onModeRef.current?.(mode), [mode]);

  const n = items.length;
  /* enough copies that the track always covers the screen while it wraps */
  const copies = Math.max(2, Math.ceil(4 / n) + 1);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;

    const st = s.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = () => {
      track.style.transform = `translate3d(${(-st.off * st.slot + st.center).toFixed(2)}px, 0, 0)`;
    };

    const measure = () => {
      const W = row.clientWidth;
      const per =
        W >= 1280 ? PER_VIEW.xl : W >= 1024 ? PER_VIEW.lg : W >= 640 ? PER_VIEW.md : PER_VIEW.sm;
      st.slot = W / per;
      st.per = per;
      st.loop = ALLOW_REPEATS || n >= Math.ceil(per) + 1;
      st.center = st.loop ? 0 : Math.max(0, (W - n * st.slot) / 2);
      row.style.setProperty("--slot", `${st.slot}px`);
      setMode(st.loop ? "loop" : n > per ? "slide" : "still");
      paint();
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(row);

    const io = new IntersectionObserver(
      ([entry]) => {
        st.visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    io.observe(row);

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(now - last, 40) / 1000 : 1 / 60;
      last = now;
      if (!st.visible || !st.slot) return;

      if (!st.drag) {
        if (st.loop) {
          st.k += ((st.hover ? 0.12 : 1) - st.k) * (1 - Math.exp(-dt * 4));
          const base = reduce ? 0 : dir * speed * st.k;
          st.off += ((base + st.vel) * dt) / st.slot;
        } else {
          st.off += (st.vel * dt) / st.slot;
        }
        st.vel *= Math.exp(-dt * 2.2);
        if (Math.abs(st.vel) < 0.5) st.vel = 0;
      }

      if (st.loop) {
        st.off = ((st.off % n) + n) % n;
      } else {
        /* not enough projects to loop: stop at the ends */
        const c = clamp(st.off, 0, Math.max(0, n - st.per));
        if (c !== st.off) {
          st.off = c;
          st.vel = 0;
        }
      }
      paint();
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [dir, speed, n]);

  /* Drag anywhere on the row. Let go while moving and it keeps its momentum. */
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const st = s.current;
    if (!st.loop && n <= st.per) return; // everything already fits
    const x0 = e.clientX;
    let lastX = x0;
    let lastT = performance.now();
    let v = 0; // content velocity in px/s
    let moved = false;

    const mv = (ev: PointerEvent) => {
      if (!moved) {
        if (Math.abs(ev.clientX - x0) < 6) return;
        moved = true;
        dragged.current = true;
        st.drag = true;
        st.vel = 0;
        rowRef.current?.setAttribute("data-drag", "true");
        lastX = ev.clientX;
        lastT = performance.now();
        return;
      }
      const t = performance.now();
      const dx = ev.clientX - lastX;
      const dt = Math.max(t - lastT, 1) / 1000;
      st.off -= dx / st.slot;
      v += (dx / dt - v) * 0.35;
      lastX = ev.clientX;
      lastT = t;
    };

    const up = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!moved) return;
      st.drag = false;
      /* a pause before release means no throw */
      if (performance.now() - lastT > 80) v = 0;
      st.vel = clamp(-v, -MAX_THROW, MAX_THROW);
      rowRef.current?.removeAttribute("data-drag");
      setTimeout(() => (dragged.current = false), 0);
    };

    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  /* Trackpad sideways swipe */
  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const st = s.current;
    st.vel = clamp(st.vel + e.deltaX * 5, -MAX_THROW, MAX_THROW);
  };

  /* Keyboard: left / right arrows nudge the row */
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const st = s.current;
    st.vel = clamp(st.vel + (e.key === "ArrowRight" ? 1 : -1) * 900, -MAX_THROW, MAX_THROW);
  };

  return (
    <div
      ref={rowRef}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      className={`relative w-full select-none overflow-hidden ${
        mode === "still" ? "" : "cursor-grab data-[drag=true]:cursor-grabbing"
      }`}
      style={{
        touchAction: "pan-y",
        overscrollBehaviorX: "contain",
        WebkitMaskImage: mode === "still" ? undefined : EDGE_FADE,
        maskImage: mode === "still" ? undefined : EDGE_FADE,
      }}
      onPointerDown={onDown}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") s.current.hover = true;
      }}
      onPointerLeave={() => (s.current.hover = false)}
      onFocusCapture={() => (s.current.hover = true)}
      onBlurCapture={() => (s.current.hover = false)}
      onClickCapture={(e) => {
        /* the end of a drag must not open a project */
        if (dragged.current) {
          e.stopPropagation();
          e.preventDefault();
        }
      }}
      onWheel={onWheel}
      onKeyDown={onKey}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {Array.from({ length: mode === "loop" ? copies : 1 }).flatMap((_, c) =>
          items.map((p) => (
            <div
              key={`${c}-${p.id}`}
              className="flex shrink-0"
              style={{ width: "var(--slot, 33.333vw)" }}
              aria-hidden={c > 0 ? true : undefined}
            >
              <Card project={p} hidden={c > 0} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export default function Projects() {
  const [modes, setModes] = useState<Record<number, Mode>>({});
  const items = projects.filter(isPublished);
  if (items.length === 0) return null;

  /* Two lanes with different projects, so the same one never shows in both rows. */
  const lanes = [items.filter((p) => rowOf(p) === 1), items.filter((p) => rowOf(p) === 2)].filter(
    (lane) => lane.length > 0
  );
  const movable = Object.values(modes).some((m) => m !== "still");

  return (
    <section
      id="projects"
      className="overflow-hidden bg-background py-24 text-foreground transition-colors duration-300"
    >
      {/* ================= HEADER ================= */}
      <div className="mx-auto mb-16 w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-[#FF7A3D]" />
            <span className="text-sm uppercase tracking-[0.3em] text-[#FF7A3D]">
              Featured Work
            </span>
          </div>

          <div className="hidden w-fit md:flex">
            <Link href="/projects">
              <Button
                text="see more project"
                variant="gold"
                iconPosition="right"
                normalIcon="/icons/right.svg"
                pressedIcon="/icons/right.svg"
              />
            </Link>
          </div>
        </div>

        <div className="mt-4 text-center">
          <h2 className="text-5xl text-foreground">Selected Projects</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            A showcase of recent work spanning design systems, web
            applications, and digital experiences.
          </p>
        </div>
      </div>

      {/* ================= ROWS (full screen width) ================= */}
      <div className="flex flex-col">
        {lanes.map((lane, i) => (
          <Row
            key={i}
            items={lane}
            dir={i === 0 ? 1 : -1}
            speed={i === 0 ? SPEED_TOP : SPEED_BOTTOM}
            start={0}
            label={i === 0 ? "Projects, moving left" : "Projects, moving right"}
            onMode={(m) => setModes((prev) => (prev[i] === m ? prev : { ...prev, [i]: m }))}
          />
        ))}
      </div>

      {movable && (
        <p className="mt-6 px-4 text-center text-sm text-muted-foreground">
          
        </p>
      )}

      {/* ================= MOBILE BUTTON ================= */}
      <div className="mt-10 px-4 sm:px-8 md:hidden">
        <div className="w-full [&>a]:flex [&>a]:w-full [&>a]:justify-center [&>a]:text-center [&>button]:flex [&>button]:w-full [&>button]:justify-center [&>button]:text-center">
          <Button
            text="See More Projects"
            variant="gold"
            iconPosition="right"
            normalIcon="/icons/right.svg"
            pressedIcon="/icons/right.svg"
            href="/projects"
          />
        </div>
      </div>
    </section>
  );
}