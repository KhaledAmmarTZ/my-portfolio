"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

/* ------------------------------------------------------------------ */
/*  Tokens                                                             */
/* ------------------------------------------------------------------ */

const ACCENT = "#FF7A3D";
const ACCENT_SOFT = (pct: number) =>
  `color-mix(in srgb, ${ACCENT} ${pct}%, transparent)`;
const HAIR = "color-mix(in srgb, var(--foreground) 16%, transparent)";
const BORDER = "var(--achievement-border, rgba(128,128,128,0.22))";
const CARD_BG =
  "var(--achievement-card, color-mix(in srgb, var(--foreground) 3%, var(--background)))";
const EASE = "cubic-bezier(.22,1,.36,1)";
const SETTLE = 0.07; // seconds; lower = snappier scroll follow

const STATEMENT = "Every milestone is another step forward.";
const WORDS = STATEMENT.split(" ");
const ACCENT_WORDS = 2;

const ACHIEVEMENTS = [
  {
    number: "01",
    year: "2024",
    category: "EDUCATION",
    title: "Academic Journey",
    description:
      "Building a strong foundation in computer science and problem-solving.",
  },
  {
    number: "02",
    year: "2025",
    category: "DEVELOPMENT",
    title: "Frontend Development",
    description:
      "Creating responsive web experiences with modern frontend technologies.",
  },
  {
    number: "03",
    year: "2025",
    category: "ARTIFICIAL INTELLIGENCE",
    title: "Machine Learning",
    description:
      "Exploring computer vision, deep learning, and intelligent systems.",
  },
  {
    number: "04",
    year: "2025",
    category: "RESEARCH",
    title: "Research & Innovation",
    description:
      "Turning technical ideas into experiments, projects, and meaningful solutions.",
  },
  {
    number: "05",
    year: "2026",
    category: "DESIGN",
    title: "UI/UX Design",
    description:
      "Combining visual design, usability, and interaction to create thoughtful products.",
  },
  {
    number: "06",
    year: "2026",
    category: "CREATIVE TECHNOLOGY",
    title: "Ideas into Reality",
    description:
      "Bringing design and technology together to create useful, engaging digital experiences.",
  },
  {
    number: "07",
    year: "ONGOING",
    category: "THE JOURNEY CONTINUES",
    title: "Still learning. Always growing.",
    description:
      "Open to new challenges, meaningful collaborations, and opportunities to build something extraordinary.",
  },
];

type Item = (typeof ACHIEVEMENTS)[number];

const LAST = ACHIEVEMENTS.length - 1;
const STAIR = 6; // px each milestone sits higher than the previous one
const CARD_H = "min(54svh, 420px)";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ */
/*  Odometer: digits roll vertically when the active step changes      */
/* ------------------------------------------------------------------ */

function Odometer({ value }: { value: number }) {
  return (
    <span
      className="relative inline-block h-[1.1em] overflow-hidden leading-none"
      aria-hidden="true"
    >
      <span
        className="flex flex-col transition-transform duration-500"
        style={{
          transform: `translateY(${-value * 1.1}em)`,
          transitionTimingFunction: EASE,
        }}
      >
        {ACHIEVEMENTS.map((a) => (
          <span
            key={a.number}
            className="block h-[1.1em] leading-[1.1] tabular-nums"
          >
            {a.number}
          </span>
        ))}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Card                                                               */
/* ------------------------------------------------------------------ */

const CORNERS = [
  { pos: "left-0 top-0", border: "border-l border-t", move: "-7px, -7px" },
  { pos: "right-0 top-0", border: "border-r border-t", move: "7px, -7px" },
  { pos: "left-0 bottom-0", border: "border-l border-b", move: "-7px, 7px" },
  { pos: "right-0 bottom-0", border: "border-r border-b", move: "7px, 7px" },
];

function Card({
  item,
  index,
  isActive,
  onSelect,
}: {
  item: Item;
  index: number;
  isActive: boolean;
  onSelect: (i: number) => void;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const el = cardRef.current;
    const tilt = tiltRef.current;
    if (!el || !tilt) return;

    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;

    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tilt.style.transform = `perspective(900px) rotateX(${(
      (0.5 - py) * 6
    ).toFixed(2)}deg) rotateY(${((px - 0.5) * 8).toFixed(2)}deg)`;
  };

  const onLeave = () => {
    if (tiltRef.current)
      tiltRef.current.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg)";
  };

  const onKey = (e: ReactKeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(index);
    }
  };

  return (
    <article
      ref={cardRef}
      tabIndex={0}
      aria-label={`${item.number}. ${item.title}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={() => onSelect(index)}
      onKeyDown={onKey}
      className="group relative mx-3 cursor-pointer outline-none focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-[#FF7A3D]"
      style={
        {
          width: "var(--cw)",
          height: CARD_H,
          opacity: "calc(.25 + var(--a, 0) * .75)",
          transform:
            "translateY(calc((1 - var(--a, 0)) * 16px)) scale(calc(.93 + var(--a, 0) * .07))",
          willChange: "transform, opacity",
          "--mx": "50%",
          "--my": "50%",
        } as CSSProperties
      }
    >
      {/* Viewfinder corners: open outward on the card in focus */}
      {CORNERS.map((c) => (
        <span
          key={c.pos}
          aria-hidden="true"
          className={`pointer-events-none absolute h-3.5 w-3.5 ${c.pos} ${c.border}`}
          style={{
            borderColor: ACCENT,
            opacity: isActive ? 1 : 0,
            transform: isActive ? `translate(${c.move})` : "translate(0, 0)",
            transition: `transform 450ms ${EASE}, opacity 300ms`,
          }}
        />
      ))}

      <div
        ref={tiltRef}
        className="h-full transition-transform duration-200 ease-out"
      >
        <div
          className="relative flex h-full flex-col justify-between overflow-hidden border p-6 transition-[border-color] duration-300 sm:p-8"
          style={{
            borderColor: isActive ? ACCENT_SOFT(55) : BORDER,
            background: CARD_BG,
          }}
        >
          {/* Pointer spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background: `radial-gradient(340px circle at var(--mx) var(--my), ${ACCENT_SOFT(
                16
              )}, transparent 65%)`,
            }}
          />

          {/* Ghost numeral: drifts against the scroll for depth */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 -right-2 select-none text-[9rem] font-bold leading-none tracking-tighter"
            style={{
              color: "transparent",
              WebkitTextStroke: `1px ${ACCENT_SOFT(isActive ? 38 : 16)}`,
              transform: "translateX(calc(var(--o, 0) * -70px))",
              transition: "-webkit-text-stroke-color 500ms",
            }}
          >
            {item.number}
          </span>

          {/* Top row */}
          <div className="relative flex items-center justify-between gap-3">
            <span
              className="text-[10px] font-medium uppercase tracking-[0.2em] sm:text-xs sm:tracking-[0.25em]"
              style={{ color: ACCENT }}
            >
              {item.category}
            </span>
            <span className="shrink-0 text-xs tabular-nums opacity-50">
              {item.year}
            </span>
          </div>

          {/* Content */}
          <div className="relative">
            <span
              aria-hidden="true"
              className="mb-5 block h-px w-12 origin-left"
              style={{
                background: ACCENT,
                transform: isActive ? "scaleX(1)" : "scaleX(.25)",
                transition: `transform 500ms ${EASE}`,
              }}
            />

            <h3
              className="inline max-w-sm bg-left-bottom bg-no-repeat pb-1 text-3xl font-medium leading-tight tracking-tight [background-size:0%_1px] transition-[background-size] duration-500 group-hover:[background-size:100%_1px] sm:text-4xl"
              style={{
                backgroundImage: `linear-gradient(${ACCENT}, ${ACCENT})`,
                WebkitBoxDecorationBreak: "clone",
                boxDecorationBreak: "clone",
              }}
            >
              {item.title}
            </h3>

            <p className="mt-4 max-w-xs text-sm leading-6 opacity-60 sm:text-base">
              {item.description}
            </p>
          </div>

          {/* Bottom row */}
          <div
            className="relative flex items-center justify-between border-t pt-4"
            style={{ borderColor: HAIR }}
          >
            <span className="text-xs tabular-nums opacity-45">
              Milestone {item.number} of {ACHIEVEMENTS[LAST].number}
            </span>

            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center border border-[#FF7A3D] text-[#FF7A3D] transition-colors duration-300 group-hover:bg-[#FF7A3D] group-hover:text-[#0B0B0F]"
            >
              <span className="inline-block -rotate-45 text-lg leading-none transition-transform duration-500 group-hover:rotate-0">
                →
              </span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Final card: text only, a quiet ending                              */
/* ------------------------------------------------------------------ */

function FinalCard({ item }: { item: Item }) {
  return (
    <article
      className="mx-3 flex flex-col justify-center sm:px-4"
      style={
        {
          width: "var(--cw)",
          height: CARD_H,
          opacity: "calc(.25 + var(--a, 0) * .75)",
          transform:
            "translateY(calc((1 - var(--a, 0)) * 16px)) scale(calc(.93 + var(--a, 0) * .07))",
        } as CSSProperties
      }
    >
      <p
        className="mb-6 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.3em]"
        style={{ color: ACCENT }}
      >
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span
            className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 motion-reduce:animate-none"
            style={{ background: ACCENT }}
          />
          <span
            className="relative inline-flex h-2 w-2 rounded-full"
            style={{ background: ACCENT }}
          />
        </span>
        {item.category}
      </p>

      <h3
        className="max-w-md font-medium leading-[1.1] tracking-tight"
        style={{ fontSize: "clamp(2rem, 4.2vw, 2.9rem)" }}
      >
        Still learning.
        <br />
        <span style={{ color: ACCENT }}>Always growing.</span>
      </h3>

      <p className="mt-6 max-w-sm text-sm leading-7 opacity-55 sm:text-base">
        {item.description}
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export default function Achievement() {
  const rootRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLHeadingElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const activeRef = useRef(0);
  const motion = useRef({ current: 0, max: 1 });
  const [active, setActive] = useState(0);

  /* ---------- Jump to a milestone (click, stair bars, arrow keys) ---------- */
  const goTo = useCallback((i: number) => {
    const root = rootRef.current;
    const el = itemRefs.current[i];
    if (!root || !el) return;

    const vw = window.innerWidth;
    const { current, max } = motion.current;
    const r = el.getBoundingClientRect();

    // where the card's centre sits when progress is 0
    const centreAtZero = r.left + r.width / 2 + current * max;
    const cp = clamp((centreAtZero - vw / 2) / (max || 1));

    const top = window.scrollY + root.getBoundingClientRect().top;
    window.scrollTo({
      top: top + cp * (root.offsetHeight - window.innerHeight),
      behavior: "smooth",
    });
  }, []);

  /* ---------- Smoothed scroll -> horizontal track ---------- */
  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const m = motion.current;
    let raf = 0;
    let lastTime = 0;
    let ready = false;

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    function frame(now: number = performance.now()) {
      raf = 0;

      /* Frame-rate independent easing: same feel at 60, 120 or 144 Hz */
      const dt = lastTime ? Math.min(now - lastTime, 34) / 1000 : 1 / 60;
      lastTime = now;

      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const rect = root!.getBoundingClientRect();

      /* Heading reveal while the section scrolls into view */
      statementRef.current?.style.setProperty(
        "--p",
        reduce ? "1" : clamp((vh * 0.9 - rect.top) / (vh * 0.9)).toFixed(3)
      );

      const dist = root!.offsetHeight - vh;
      if (dist <= 0) {
        lastTime = 0;
        return;
      }

      const target = clamp(-rect.top / dist);
      const max = Math.max(0, track!.scrollWidth - vw);

      if (!ready) {
        m.current = target; // no tween on first paint / reload
        ready = true;
      }

      /* Quick, soft settle (time constant ~70ms) */
      const k = 1 - Math.exp(-dt / SETTLE);
      let next = reduce ? target : m.current + (target - m.current) * k;
      if (Math.abs(target - next) * max < 0.2) next = target; // sub-pixel: stop
      m.current = next;
      m.max = max;

      root!.style.setProperty("--cp", next.toFixed(4));
      track!.style.transform = `translate3d(${(-next * max).toFixed(
        2
      )}px, 0, 0)`;

      /* Proximity to viewport centre drives each card */
      let best = activeRef.current;
      let bestD = Infinity;
      let currentD = Infinity;

      itemRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const o = (r.left + r.width / 2 - vw / 2) / vw; // signed offset
        const lin = clamp(1 - Math.abs(o) * 2);
        const a = reduce ? 1 : lin * lin * (3 - 2 * lin); // smoothstep

        el.style.setProperty("--a", a.toFixed(3));
        el.style.setProperty("--o", o.toFixed(3));

        const d = Math.abs(o);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
        if (i === activeRef.current) currentD = d;
      });

      /* Hysteresis: only switch once the new card is clearly closer */
      if (best !== activeRef.current && bestD < currentD - 0.012) {
        activeRef.current = best;
        setActive(best);
      }

      if (next !== target) schedule();
      else lastTime = 0;
    }

    frame();

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* ---------- ← / → while the section is pinned ---------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      )
        return;

      const root = rootRef.current;
      if (!root) return;
      const r = root.getBoundingClientRect();
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return;

      e.preventDefault();
      const dir = e.key === "ArrowRight" ? 1 : -1;
      goTo(clamp(activeRef.current + dir, 0, LAST));
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo]);

  return (
    <section
      ref={rootRef}
      id="achievements"
      aria-label="Achievements"
      className="relative w-full"
      style={
        {
          height: `${ACHIEVEMENTS.length * 100}svh`,
          background: "var(--background)",
          color: "var(--foreground)",
          "--cw": "min(80vw, 360px)",
        } as CSSProperties
      }
    >
      <style>{`@keyframes ach-drip{0%{transform:translateY(-100%)}100%{transform:translateY(260%)}}`}</style>

      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        {/* ================= HEADING ================= */}
        <div className="relative z-10 mb-6 w-full px-4 sm:mb-8 sm:px-8 md:px-12 lg:px-16 xl:px-20">
          <div className="flex items-end justify-between gap-6">
            <div className="min-w-0">
              <p
                className="mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.3em]"
                style={{ color: ACCENT }}
              >
                <span
                  aria-hidden="true"
                  className="h-px w-8"
                  style={{ background: ACCENT }}
                />
                Achievements
              </p>

              <h2
                ref={statementRef}
                className="font-bold leading-[1.12] tracking-tight"
                style={
                  {
                    fontSize: "clamp(1.9rem, 3vw + 1rem, 3.5rem)",
                    "--n": WORDS.length,
                  } as CSSProperties
                }
              >
                {WORDS.map((w, i) => (
                  <span
                    key={i}
                    className="mr-[.25em] inline-block"
                    style={
                      {
                        "--i": i,
                        "--w":
                          "clamp(0, calc(var(--p, 0) * var(--n) - var(--i)), 1)",
                        opacity: "calc(.14 + var(--w) * .86)",
                        transform: "translateY(calc((1 - var(--w)) * .3em))",
                        color:
                          i >= WORDS.length - ACCENT_WORDS
                            ? ACCENT
                            : undefined,
                      } as CSSProperties
                    }
                  >
                    {w}
                  </span>
                ))}
              </h2>
            </div>

            {/* Rolling counter */}
            <div
              className="hidden shrink-0 items-baseline gap-2 sm:flex"
              role="status"
              aria-live="off"
            >
              <span
                className="text-5xl font-light lg:text-6xl"
                style={{ color: ACCENT }}
              >
                <Odometer value={active} />
              </span>
              <span className="text-sm tabular-nums opacity-40">
                / {ACHIEVEMENTS[LAST].number}
              </span>
            </div>
          </div>
        </div>

        {/* ================= HORIZONTAL TRACK ================= */}
        <div className="relative z-10 w-full overflow-visible">
          <ol
            ref={trackRef}
            className="flex w-max items-start will-change-transform"
            style={{
              paddingLeft: "max(0px, calc((100vw - var(--cw)) / 2 - 12px))",
              paddingRight: "max(0px, calc((100vw - var(--cw)) / 2 - 12px))",
              paddingTop: STAIR * LAST,
            }}
          >
            {ACHIEVEMENTS.map((item, index) => {
              /* Rail fill: how much of this milestone's line is lit */
              const fill =
                index === 0
                  ? active > 0
                    ? 1
                    : 0
                  : index === LAST
                  ? active === LAST
                    ? 1
                    : 0
                  : index < active
                  ? 1
                  : index === active
                  ? 0.5
                  : 0;

              const railSide: CSSProperties = {
                left: index === 0 ? "50%" : 0,
                right: index === LAST ? "50%" : 0,
              };

              return (
                <li
                  key={item.number}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  className="relative shrink-0"
                  style={{
                    width: "calc(var(--cw) + 24px)",
                    /* each milestone sits one step higher than the last */
                    transform: `translateY(${-index * STAIR}px)`,
                  }}
                >
                  {index === LAST ? (
                    <FinalCard item={item} />
                  ) : (
                    <Card
                      item={item}
                      index={index}
                      isActive={active === index}
                      onSelect={goTo}
                    />
                  )}

                  {/* Rail + node */}
                  <div aria-hidden="true" className="relative mt-7 h-3">
                    <span
                      className="absolute top-1/2 h-px"
                      style={{ ...railSide, background: HAIR }}
                    />
                    <span
                      className="absolute top-1/2 h-px origin-left"
                      style={{
                        ...railSide,
                        background: ACCENT,
                        transform: `scaleX(${fill})`,
                        transition: `transform 500ms ${EASE}`,
                      }}
                    />
                    <span
                      className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border"
                      style={{
                        borderColor: index <= active ? ACCENT : HAIR,
                        background:
                          index <= active ? ACCENT : "var(--background)",
                        boxShadow:
                          index === active
                            ? `0 0 0 5px ${ACCENT_SOFT(22)}`
                            : "0 0 0 0 transparent",
                        transition: `background 350ms, border-color 350ms, box-shadow 350ms`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ================= STAIR PROGRESS ================= */}
        <div className="relative z-10 mt-6 flex w-full items-end justify-between gap-6 px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
          <div className="flex items-end gap-1" role="group" aria-label="Jump to milestone">
            {ACHIEVEMENTS.map((item, index) => (
              <button
                key={item.number}
                type="button"
                onClick={() => goTo(index)}
                title={item.title}
                aria-label={`Go to ${item.title}`}
                aria-current={active === index}
                className="group/step flex h-9 w-5 cursor-pointer items-end outline-none focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A3D]"
              >
                <span
                  className="block w-full transition-[height,background-color] duration-300 group-hover/step:brightness-125"
                  style={{
                    height: 8 + index * 4,
                    background: index <= active ? ACCENT : HAIR,
                    transitionTimingFunction: EASE,
                  }}
                />
              </button>
            ))}
          </div>

          <span className="font-mono text-xs tabular-nums opacity-50 sm:hidden">
            {ACHIEVEMENTS[active].number} / {ACHIEVEMENTS[LAST].number}
          </span>

          <p
            className="hidden items-center gap-3 text-xs opacity-50 sm:flex"
            style={{ opacity: "clamp(0, calc(.5 - var(--cp, 0) * 10), .5)" }}
          >
            <span
              aria-hidden="true"
              className="relative block h-6 w-px overflow-hidden"
              style={{ background: HAIR }}
            >
              <span
                className="absolute left-0 top-0 block h-2 w-px motion-reduce:hidden"
                style={{
                  background: ACCENT,
                  animation: "ach-drip 1.8s cubic-bezier(.6,0,.4,1) infinite",
                }}
              />
            </span>
            Scroll, or use the arrow keys
          </p>
        </div>
      </div>
    </section>
  );
}