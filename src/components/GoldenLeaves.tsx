"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/* -------------------------------------------------------------------------- */
/* Configuration                                                              */
/* -------------------------------------------------------------------------- */

const COUNT_DESKTOP = 12;
const COUNT_MOBILE = 7;

const SLOWEST = 28;
const FASTEST = 62;
const MAX_OPACITY = 0.85;
const Z_INDEX = 40;

type GoldenLeavesProps = {
  /** CSS selector of the section used as the starting reference. */
  startSelector?: string;

  /** Starting position inside the target section: 0 = top, 0.5 = middle, 1 = bottom. */
  startAt?: number;

  /** CSS selector of the section where the leaves should stop. */
  endSelector?: string;

  /** Stop position inside the end section: 0 = top, 0.5 = middle, 1 = bottom. */
  endAt?: number;
};

type Leaf = {
  id: number;
  left: number;
  size: number;
  fall: number;
  delay: number;
  sway: number;
  swayDur: number;
  spinDur: number;
  tilt: number;
  spin: number;
  opacity: number;
  blink: number;
  blinkDelay: number;
  shade: "a" | "b" | "c";
};

const rand = (min: number, max: number) =>
  min + Math.random() * (max - min);

function makeLeaves(count: number, viewportHeight: number): Leaf[] {
  const shades: Leaf["shade"][] = ["a", "b", "c"];

  return Array.from({ length: count }, (_, id) => {
    const depth = Math.random();
    const speed = SLOWEST + depth * (FASTEST - SLOWEST);
    const fall = (viewportHeight + 120) / speed;

    return {
      id,
      left: rand(-2, 100),
      size: 12 + depth * 20,
      fall,
      delay: -rand(0, fall),
      sway: rand(18, 60),
      swayDur: rand(4, 8),
      spinDur: rand(6, 14),
      tilt: rand(-40, 40),
      spin: Math.random() > 0.5 ? 90 : -90,
      opacity: 0.35 + depth * (MAX_OPACITY - 0.35),
      blink: rand(2.4, 5.8),
      blinkDelay: -rand(0, 6),
      shade: shades[Math.floor(Math.random() * shades.length)],
    };
  });
}

/* -------------------------------------------------------------------------- */
/* Animation CSS                                                              */
/* -------------------------------------------------------------------------- */

const CSS = `
/*
  The layer is pinned to the viewport (position: fixed), so stars always fall
  downward relative to the screen. Scrolling no longer makes them drift upward,
  including while the Achievement section is pinned.
*/
.gl-layer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: ${Z_INDEX};
}

.gl-fall {
  position: absolute;
  top: 0;
  will-change: transform, translate;
  animation:
    gl-fall var(--fall) linear var(--delay) infinite,
    gl-sway var(--swayDur) ease-in-out infinite alternate;
}

.gl-spin {
  width: 100%;
  height: 100%;
  animation:
    gl-spin var(--spinDur) linear infinite,
    gl-blink var(--blink) ease-in-out var(--blinkDelay) infinite;
}

.gl-spin svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(0 0 4px rgba(255, 122, 61, 0.55));
}

@keyframes gl-fall {
  from { translate: 0 -60px; }
  to   { translate: 0 var(--h); }
}

@keyframes gl-sway {
  from { transform: translate3d(calc(var(--sway) * -1), 0, 0); }
  to   { transform: translate3d(var(--sway), 0, 0); }
}

@keyframes gl-spin {
  from { transform: rotate(var(--tilt)) rotateY(0deg); }
  to {
    transform:
      rotate(calc(var(--tilt) + var(--spin)))
      rotateY(360deg);
  }
}

/* the star fades out, flickers back in, and disappears again */
@keyframes gl-blink {
  0%   { opacity: 0; }
  12%  { opacity: 1; }
  30%  { opacity: .25; }
  45%  { opacity: 1; }
  70%  { opacity: 1; }
  100% { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .gl-layer {
    display: none;
  }
}
`;

/* A five-point star in a 24 x 24 box, and its centre-to-tip facet lines */
const STAR_PATH =
  "M12 1.5L14.59 8.94 22.46 9.1 16.18 13.86 18.46 21.4 12 16.9 5.54 21.4 7.82 13.86 1.54 9.1 9.41 8.94Z";
const STAR_FACETS =
  "M12 12.5V1.5M12 12.5L22.46 9.1M12 12.5L18.46 21.4M12 12.5L5.54 21.4M12 12.5L1.54 9.1";

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function GoldenLeaves({
  startSelector,
  startAt = 0,
  endSelector,
  endAt = 0,
}: GoldenLeavesProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const built = useRef({ height: 0, mobile: false });

  const [viewportHeight, setViewportHeight] = useState(0);
  const [leaves, setLeaves] = useState<Leaf[]>([]);

  useEffect(() => {
    const layer = layerRef.current;
    const parent = layer?.parentElement;

    if (!layer || !parent) return;

    const target = startSelector
      ? document.querySelector<HTMLElement>(startSelector)
      : null;

    const endTarget = endSelector
      ? document.querySelector<HTMLElement>(endSelector)
      : null;

    let raf = 0;

    /* Show the stars only between the start point and the end of the
       page wrapper, by clipping the fixed layer. */
    const clip = () => {
      raf = 0;

      const vh = window.innerHeight;
      const parentRect = parent.getBoundingClientRect();

      /* start line (viewport Y) */
      let startY = parentRect.top;

      if (target) {
        const t = target.getBoundingClientRect();
        const position = Math.max(0, Math.min(1, startAt));
        startY = t.top + t.height * position;
      }

      /* end line (viewport Y) */
      let endY = parentRect.bottom;

      if (endTarget) {
        const e = endTarget.getBoundingClientRect();
        const position = Math.max(0, Math.min(1, endAt));
        endY = e.top + e.height * position;
      }

      const top = Math.max(0, Math.min(vh, startY));
      const bottom = Math.max(0, Math.min(vh, vh - endY));

      layer.style.clipPath =
        top + bottom >= vh
          ? "inset(100%)"
          : `inset(${top.toFixed(1)}px 0 ${bottom.toFixed(1)}px 0)`;
    };

    const requestClip = () => {
      if (!raf) raf = requestAnimationFrame(clip);
    };

    const rebuild = () => {
      const vh = window.innerHeight;
      const mobile = window.innerWidth < 640;
      const previous = built.current;

      setViewportHeight(vh);

      const heightChanged =
        Math.abs(vh - previous.height) / Math.max(previous.height, 1) > 0.3;

      if (
        previous.height === 0 ||
        mobile !== previous.mobile ||
        heightChanged
      ) {
        built.current = { height: vh, mobile };

        setLeaves(
          makeLeaves(mobile ? COUNT_MOBILE : COUNT_DESKTOP, vh),
        );
      }

      requestClip();
    };

    rebuild();

    const observer = new ResizeObserver(rebuild);
    observer.observe(parent);

    if (target) observer.observe(target);
    if (endTarget) observer.observe(endTarget);

    window.addEventListener("scroll", requestClip, { passive: true });
    window.addEventListener("resize", rebuild);
    window.addEventListener("load", rebuild);

    return () => {
      observer.disconnect();

      window.removeEventListener("scroll", requestClip);
      window.removeEventListener("resize", rebuild);
      window.removeEventListener("load", rebuild);

      if (raf) cancelAnimationFrame(raf);
    };
  }, [startSelector, startAt, endSelector, endAt]);

  return (
    <div
      ref={layerRef}
      className="gl-layer"
      aria-hidden="true"
      style={
        {
          height: `${viewportHeight}px`,
          clipPath: "inset(100%)",
          "--h": `${viewportHeight}px`,
        } as CSSProperties
      }
    >
      <style>{CSS}</style>

      {/* Shared orange gradients */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: "absolute" }}
        focusable="false"
      >
        <defs>
          <linearGradient id="gl-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFB07A" />
            <stop offset=".55" stopColor="#FF7A3D" />
            <stop offset="1" stopColor="#C9490F" />
          </linearGradient>

          <linearGradient id="gl-b" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF9A5C" />
            <stop offset=".55" stopColor="#F2661F" />
            <stop offset="1" stopColor="#A83A0A" />
          </linearGradient>

          <linearGradient id="gl-c" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFC59A" />
            <stop offset=".55" stopColor="#FF8A4D" />
            <stop offset="1" stopColor="#D9570F" />
          </linearGradient>
        </defs>
      </svg>

      {leaves.map((leaf) => (
        <div
          key={leaf.id}
          className="gl-fall"
          style={
            {
              left: `${leaf.left}%`,
              width: leaf.size,
              height: leaf.size,
              opacity: leaf.opacity,
              "--fall": `${leaf.fall}s`,
              "--delay": `${leaf.delay}s`,
              "--sway": `${leaf.sway}px`,
              "--swayDur": `${leaf.swayDur}s`,
            } as CSSProperties
          }
        >
          <div
            className="gl-spin"
            style={
              {
                "--tilt": `${leaf.tilt}deg`,
                "--spin": `${leaf.spin}deg`,
                "--spinDur": `${leaf.spinDur}s`,
                "--blink": `${leaf.blink}s`,
                "--blinkDelay": `${leaf.blinkDelay}s`,
              } as CSSProperties
            }
          >
            <svg viewBox="0 0 24 24" focusable="false">
              <path
                d={STAR_PATH}
                fill={`url(#gl-${leaf.shade})`}
                stroke="rgba(150,55,10,0.5)"
                strokeWidth=".7"
                strokeLinejoin="round"
              />

              <path
                d={STAR_FACETS}
                fill="none"
                stroke="rgba(110,35,0,0.3)"
                strokeWidth=".5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}