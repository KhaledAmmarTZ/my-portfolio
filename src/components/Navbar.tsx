"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/data/navItems";
import { ArrowRight, ArrowUpRight } from "lucide-react";

/*
  "Island" navbar. Colours live in THEME below: change PRIMARY to recolour it.

  The pill is one object that changes shape:
  - At the top of the page it is fully open: logo, name, links, call to action.
  - Once you scroll, it folds down to a small island showing the page you are on.
  - Hover, focus, or changing page unfolds it again.
  - A comet of light orbits its rim as you scroll, so the rim is the progress bar.
  - On mobile the same pill grows downward into a menu card.
  - The pill is real glass: it blurs, saturates and (in Chromium) refracts the page behind it.
*/

const INTRO_KEY = "logo-intro-seen";
const INTRO_HOLD_MS = 800;
const INTRO_MOVE_MS = 1500;
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const GLASS_FILTER_ID = "nav-island-refract";

/* =====================================================================
   THEME
   Change PRIMARY and every colour in the navbar follows. Everything else
   is derived from it. To pin any shade yourself, replace its mix(...) with
   a hex value, e.g. soft: "#FF9A66".
   ===================================================================== */
const PRIMARY = "#FF7A3D";

const hexToRgb = (hex: string): number[] => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/* Blend colour `a` toward colour `b` by amount t (0 = a, 1 = b) */
const mix = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return (
    "#" +
    A.map((v, i) => Math.round(v + (B[i] - v) * t))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
};

const triplet = (hex: string) => hexToRgb(hex).join(" ");

const THEME = {
  primary: PRIMARY,
  soft: mix(PRIMARY, "#FFFFFF", 0.22), // lighter shade: top of gradients
  hot: mix(PRIMARY, "#FFFFFF", 0.12), // button hover
  bright: mix(PRIMARY, "#FFFFFF", 0.82), // head of the comet
  onPrimary: mix(PRIMARY, "#000000", 0.92), // text and icons on primary
  glass: mix(PRIMARY, "#000000", 0.94), // dark tint inside the glass
  text: "#FFFFFF", // link and name colour
  light: "#FFFFFF", // glass highlights, rims, hairlines
  shadow: "#000000", // drop shadows and the mobile scrim
};

/* Exposed as CSS variables so Tailwind classes and inline styles share them */
const themeVars = {
  "--nav-primary": THEME.primary,
  "--nav-primary-rgb": triplet(THEME.primary),
  "--nav-soft": THEME.soft,
  "--nav-hot": THEME.hot,
  "--nav-bright": THEME.bright,
  "--nav-on-primary": THEME.onPrimary,
  "--nav-glass-rgb": triplet(THEME.glass),
  "--nav-text": THEME.text,
  "--nav-light": THEME.light,
  "--nav-light-rgb": triplet(THEME.light),
  "--nav-shadow": THEME.shadow,
  "--nav-shadow-rgb": triplet(THEME.shadow),
} as React.CSSProperties;

type Phase = "intro" | "moving" | "done";

type Fly = {
  left: number;
  top: number;
  size: number;
  dx: number;
  dy: number;
  scale: number;
};

/* Links lean toward the cursor, like they have a little gravity */
const magnet = (e: React.MouseEvent<HTMLElement>) => {
  const wrap = e.currentTarget;
  const el = wrap.firstElementChild as HTMLElement | null;
  if (!el) return;

  const r = wrap.getBoundingClientRect();
  const x = (e.clientX - (r.left + r.width / 2)) * 0.28;
  const y = (e.clientY - (r.top + r.height / 2)) * 0.4;

  el.style.transform = `translate(${x}px, ${y}px)`;
};

const unmagnet = (e: React.MouseEvent<HTMLElement>) => {
  const el = e.currentTarget.firstElementChild as HTMLElement | null;
  if (el) el.style.transform = "";
};

export default function Navbar() {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [hoverOpen, setHoverOpen] = useState(false);
  const [peek, setPeek] = useState(false);
  const [refract, setRefract] = useState(false);

  const [phase, setPhase] = useState<Phase>("intro");
  const [fly, setFly] = useState<Fly | null>(null);

  const logoRef = useRef<HTMLSpanElement>(null);
  const logoVideoRef = useRef<HTMLVideoElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const logoReplayTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );
  const firstRoute = useRef(true);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const activeIndex = navItems.findIndex((item) => isActive(item.href));
  const currentLabel = activeIndex >= 0 ? navItems[activeIndex].label : "Menu";

  /* Desktop: open at the top, folded while scrolling, unfolds on interaction */
  const expanded = !scrolled || hoverOpen || peek;

  /* ---------- Real light refraction (Chromium only, plain blur elsewhere) ---------- */
useEffect(() => {
  const onScroll = () => {
    setScrolled(window.scrollY > 32);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  };
}, []);

  /* ---------- First-visit logo intro ---------- */
  useLayoutEffect(() => {
    let seen = false;

    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {}

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const el = logoRef.current;

    if (seen || reduceMotion || !el || window.scrollY > 32) {
      setPhase("done");
      return;
    }

    const r = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    setFly({
      left: r.left,
      top: r.top,
      size: r.width,
      dx: vw / 2 - (r.left + r.width / 2),
      dy: vh / 2 - (r.top + r.height / 2),
      scale: Math.min(7, (Math.min(vw, vh) * 0.38) / r.width),
    });

    const t1 = setTimeout(() => setPhase("moving"), INTRO_HOLD_MS);

    const t2 = setTimeout(() => {
      setPhase("done");
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
    }, INTRO_HOLD_MS + INTRO_MOVE_MS + 50);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  /* ---------- Lock page scroll while the intro plays ---------- */
  useEffect(() => {
    if (phase === "done") return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  /* ---------- Scroll state and progress ---------- */
useEffect(() => {
  const onScroll = () => {
    setScrolled(window.scrollY > 32);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
  };
}, []);

  /* ---------- Unfold briefly when the page changes ---------- */
  useEffect(() => {
    setMenuOpen(false);

    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }

    setPeek(true);
    const t = setTimeout(() => setPeek(false), 1800);

    return () => clearTimeout(t);
  }, [pathname]);

  /* ---------- Mobile menu: Escape, scroll lock, resize ---------- */
  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };

    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  useEffect(
    () => () => {
      clearTimeout(closeTimer.current);
      clearTimeout(logoReplayTimer.current);
    },
    []
  );

  const handleLogoEnded = () => {
    clearTimeout(logoReplayTimer.current);

    logoReplayTimer.current = setTimeout(() => {
      const video = logoVideoRef.current;
      if (!video) return;

      video.currentTime = 0;
      void video.play().catch(() => {
        // Playback can be blocked by the browser; the next interaction may allow it.
      });
    }, 5000);
  };

  const openIsland = () => {
    clearTimeout(closeTimer.current);
    setHoverOpen(true);
  };

  const closeIsland = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setHoverOpen(false), 280);
  };


  const glassBackdrop = `blur(10px) saturate(190%) brightness(1.08) url(#${GLASS_FILTER_ID})`;

  return (
    <>
      {/* SVG filter: bends the backdrop like a thick pane of glass */}
      <svg
        aria-hidden
        width="0"
        height="0"
        className="pointer-events-none absolute"
      >
        <defs>
          <filter
            id={GLASS_FILTER_ID}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.006 0.014"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="soft" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="soft"
              scale="20"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <style>{`
        @keyframes navLabelIn {
          from { transform: translateY(70%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes navShine {
          0%   { transform: translateX(-130%) skewX(-20deg); opacity: 0; }
          6%   { opacity: 1; }
          30%  { opacity: 1; }
          36%  { transform: translateX(330%) skewX(-20deg); opacity: 0; }
          100% { transform: translateX(330%) skewX(-20deg); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .nav-island * {
            transition-duration: 1ms !important;
            animation: none !important;
          }
        }
      `}</style>

      {/* ---------- Intro animation ---------- */}
      {phase !== "done" && (
        <>
          <div
            aria-hidden
            className={`fixed inset-0 z-60 bg-(--background) transition-opacity duration-1300 ease-out ${
              phase === "moving" ? "opacity-0" : "opacity-100"
            }`}
          />

          {fly && (
            <div
              aria-hidden
              className="pointer-events-none fixed z-70 will-change-transform"
              style={{
                left: fly.left,
                top: fly.top,
                width: fly.size,
                height: fly.size,
                transformOrigin: "center",
                transform:
                  phase === "intro"
                    ? `translate(${fly.dx}px, ${fly.dy}px) scale(${fly.scale})`
                    : "translate(0px, 0px) scale(1)",
                transition: `transform ${INTRO_MOVE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              }}
            >
              <Image
                src="/icons/logo.png"
                alt=""
                width={256}
                height={256}
                priority
                className="size-full object-contain"
                style={{
                  opacity: 1,
                  animation: "logoIntroFadeIn 500ms ease-in-out both",
                }}
              />
            </div>
          )}
        </>
      )}

      {/* ---------- Scrim behind the mobile menu ---------- */}
      <div
        aria-hidden
        onClick={() => setMenuOpen(false)}
        style={themeVars}
        className={`fixed inset-0 z-40 bg-(--nav-shadow)/50 backdrop-blur-sm transition-opacity duration-500 md:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* ---------- Navbar ---------- */}
      <header
        style={themeVars}
        className={`nav-island pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 ${
          phase === "moving" ? "transition-opacity duration-1400" : ""
        } ${phase === "intro" ? "opacity-0" : "opacity-100"}`}
      >
        {/* Rim: 1px of light that the comet travels along */}
      <div
        onMouseEnter={openIsland}
        onMouseLeave={closeIsland}
        onFocus={openIsland}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            closeIsland();
          }
        }}
        className="pointer-events-auto relative w-[calc(100vw-2rem)] rounded-[1.9rem] p-px md:w-auto"
        style={{ background: "rgb(var(--nav-light-rgb)/0.14)" }}
      >
        {/* the "Comet glow bleeding outside the rim" span is deleted */}


          {/* Body of the island: the glass itself */}
          <div
            className="relative rounded-[calc(1.9rem-1px)] shadow-[0_18px_50px_-12px_rgb(var(--nav-shadow-rgb)/0.55),inset_0_1.5px_0_rgb(var(--nav-light-rgb)/0.3),inset_0_-1px_0_rgb(var(--nav-light-rgb)/0.06)] backdrop-blur-xl backdrop-saturate-200"
            style={{
              background:
                "linear-gradient(135deg, rgb(var(--nav-light-rgb)/0.18) 0%, rgb(var(--nav-light-rgb)/0.05) 45%, rgb(var(--nav-primary-rgb)/0.10) 100%), rgb(var(--nav-glass-rgb)/0.34)",
              ...(refract
                ? {
                    backdropFilter: glassBackdrop,
                    WebkitBackdropFilter: glassBackdrop,
                  }
                : null),
            }}
          >
            {/* Specular sheen along the top rim */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-8 top-0 h-px rounded-full bg-linear-to-r from-transparent via-(--nav-light)/70 to-transparent"
            />

            {/* Frosted grain so the glass feels physical */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[0.07] mix-blend-overlay"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
              }}
            />

            {/* Warm light leaking in from the top edge */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_140%_at_50%_-50%,rgb(var(--nav-primary-rgb)/0.22),transparent_60%)]"
            />
            {/* Orange glass shine: sweeps across, then rests */}
<span
  aria-hidden
  className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
>
  <span
    className="absolute inset-y-0 left-0 w-1/3"
    style={{
      background:
        "linear-gradient(100deg, transparent 0%, rgb(var(--nav-primary-rgb)/0.14) 35%, color-mix(in srgb, var(--nav-bright) 55%, transparent) 50%, rgb(var(--nav-primary-rgb)/0.14) 65%, transparent 100%)",
      filter: "blur(6px)",
      animation: "navShine 7s ease-in-out 2.5s infinite",
    }}
  />
</span>

            {/* ----- Top row ----- */}
            <div
              className={`relative flex items-center justify-between p-1.5 [text-shadow:0_1px_10px_rgb(var(--nav-shadow-rgb)/0.35)] transition-[padding] duration-700 ${EASE} ${
                expanded ? "md:py-2.5 md:pl-3 md:pr-3" : ""
              }`}
            >
              {/* Logo + name */}
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                aria-label="Khaled Ammar, home"
                className="relative z-10 flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nav-primary)"
              >
                <span
                  ref={logoRef}
                  className={`relative block size-10 shrink-0 transition-transform duration-500 hover:rotate-[-8deg] ${
                    phase === "done" ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-full bg-(--nav-primary)/30 blur-md"
                  />
                  <video
                    ref={logoVideoRef}
                    src="/icons/logogif.webm"
                    aria-label="Khaled Ammar logo"
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    onEnded={handleLogoEnded}
                    className="size-10 shrink-0 object-contain"
                  />
                </span>

                {/* Name: always on mobile, desktop only while unfolded */}
                <span
                  className={`grid grid-cols-[1fr] transition-[grid-template-columns,opacity] duration-700 ${EASE} ${
                    expanded
                      ? "md:grid-cols-[1fr] md:opacity-100"
                      : "md:grid-cols-[0fr] md:opacity-0"
                  }`}
                >
                  <span className="min-w-0 overflow-hidden">
                    <span className="block whitespace-nowrap pl-3 pr-1 text-base font-bold tracking-tight text-(--nav-text) md:text-lg">
                      Khaled Ammar
                    </span>
                  </span>
                </span>
              </Link>

              {/* Current page: desktop only, while folded */}
              <div
                aria-hidden={expanded}
                className={`hidden md:grid transition-[grid-template-columns,opacity] duration-700 ${EASE} ${
                  expanded
                    ? "grid-cols-[0fr] opacity-0"
                    : "grid-cols-[1fr] opacity-100"
                }`}
              >
                <div className="min-w-0 overflow-hidden">
                  <div className="flex items-center gap-2.5 whitespace-nowrap pl-3 pr-4">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-(--nav-primary) opacity-60" />
                      <span className="relative inline-flex size-2 rounded-full bg-(--nav-primary)" />
                    </span>
                    <span
                      key={currentLabel}
                      className="text-sm font-medium text-(--nav-text)"
                      style={{ animation: "navLabelIn 600ms both" }}
                    >
                      {currentLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Desktop links */}
              <nav
                aria-label="Primary"
                className={`hidden md:grid transition-[grid-template-columns,opacity] duration-700 ${EASE} ${
                  expanded
                    ? "grid-cols-[1fr] opacity-100"
                    : "grid-cols-[0fr] opacity-0"
                }`}
              >
                <div className="min-w-0 overflow-x-clip">
                  <ul className="flex items-center pl-6">
                    {navItems.map((item) => {
                      const active = isActive(item.href);

                      return (
                        <li
                          key={item.label}
                          onMouseMove={magnet}
                          onMouseLeave={unmagnet}
                        >
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`group/link relative block overflow-hidden rounded-full text-sm font-medium transition-transform duration-300 ease-out focus-visible:outline-2 focus-visible:outline-(--nav-primary) ${
                              active ? "text-(--nav-text)" : "text-(--nav-text)/70"
                            }`}
                          >
                            {/* Two copies of the label roll past each other */}
                            <span
                              className={`relative block px-4 py-2 transition-transform duration-500 ${EASE} group-hover/link:-translate-y-full group-focus-visible/link:-translate-y-full`}
                            >
                              {item.label}
                            </span>
                            <span
                              aria-hidden
                              className={`absolute inset-0 flex translate-y-full items-center justify-center px-4 py-2 text-(--nav-primary) transition-transform duration-500 ${EASE} group-hover/link:translate-y-0 group-focus-visible/link:translate-y-0`}
                            >
                              {item.label}
                            </span>

                            {/* Marks the page you are on */}
                            <span
                              aria-hidden
                              className={`absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-(--nav-primary) shadow-[0_0_8px_var(--nav-primary)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.8,0.64,1)] ${
                                active ? "scale-100" : "scale-0"
                              }`}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </nav>

              {/* Desktop call to action */}
              <div
                className={`hidden md:grid transition-[grid-template-columns,opacity] duration-700 ${EASE} ${
                  expanded
                    ? "grid-cols-[1fr] opacity-100"
                    : "grid-cols-[0fr] opacity-0"
                }`}
              >
                <div className="min-w-0 overflow-x-clip">
                  <div className="pl-6">
                    <Link
                      href="/contact"
                      className="group/cta flex items-center gap-3 whitespace-nowrap rounded-full border border-(--nav-light)/30 bg-linear-to-b from-(--nav-soft) to-(--nav-primary) py-1 pl-5 pr-1 text-sm font-semibold text-(--nav-on-primary) text-shadow-none shadow-[inset_0_1.5px_0_rgb(var(--nav-light-rgb)/0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nav-light)"
                    >
                      Let&apos;s talk
                      <span className="grid size-8 place-items-center rounded-full bg-(--nav-on-primary) text-(--nav-primary) transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/cta:rotate-45">
                        <ArrowUpRight size={16} />
                      </span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Mobile toggle: two bars that cross into an X */}
              <button
                type="button"
                aria-label={
                  menuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                onClick={() => setMenuOpen((o) => !o)}
                className="relative z-10 grid size-10 place-items-center rounded-full border border-(--nav-light)/15 bg-(--nav-light)/8 text-(--nav-text) transition-colors duration-200 hover:border-(--nav-primary)/60 hover:text-(--nav-primary) focus-visible:outline-2 focus-visible:outline-(--nav-primary) md:hidden"
              >
                <span
                  aria-hidden
                  className={`absolute h-0.5 w-4 rounded-full bg-current transition-transform duration-500 ${EASE} ${
                    menuOpen ? "rotate-45" : "-translate-y-1"
                  }`}
                />
                <span
                  aria-hidden
                  className={`absolute h-0.5 w-4 rounded-full bg-current transition-transform duration-500 ${EASE} ${
                    menuOpen ? "-rotate-45" : "translate-y-1"
                  }`}
                />
              </button>
            </div>

            {/* ----- Mobile menu: the island grows downward ----- */}
            <div
              id="mobile-menu"
              aria-hidden={!menuOpen}
              className={`relative grid transition-[grid-template-rows] duration-700 ${EASE} md:hidden ${
                menuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <nav
                  aria-label="Mobile"
                  className="max-h-[75svh] overflow-y-auto px-5 pb-5 pt-2"
                >
                  <ul className="flex flex-col">
                    {navItems.map((item, i) => {
                      const active = isActive(item.href);

                      return (
                        <li
                          key={item.label}
                          className={`transition-all duration-600 ${EASE} ${
                            menuOpen
                              ? "translate-y-0 opacity-100"
                              : "translate-y-4 opacity-0"
                          }`}
                          style={{
                            transitionDelay: menuOpen
                              ? `${160 + i * 55}ms`
                              : "0ms",
                          }}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            tabIndex={menuOpen ? 0 : -1}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center justify-between border-b border-(--nav-light)/10 py-3.5 text-3xl font-semibold tracking-tight transition-colors duration-200 hover:text-(--nav-primary) focus-visible:outline-2 focus-visible:outline-(--nav-primary) ${
                              active ? "text-(--nav-primary)" : "text-(--nav-text)"
                            }`}
                          >
                            {item.label}
                            <span
                              aria-hidden
                              className={`size-2 rounded-full bg-(--nav-primary) shadow-[0_0_10px_var(--nav-primary)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.8,0.64,1)] ${
                                active ? "scale-100" : "scale-0"
                              }`}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <div
                    className={`mt-5 transition-all duration-600 ${EASE} ${
                      menuOpen
                        ? "translate-y-0 opacity-100"
                        : "translate-y-4 opacity-0"
                    }`}
                    style={{
                      transitionDelay: menuOpen
                        ? `${160 + navItems.length * 55}ms`
                        : "0ms",
                    }}
                  >
                    <Link
                      href="/contact"
                      onClick={() => setMenuOpen(false)}
                      tabIndex={menuOpen ? 0 : -1}
                      className="group/cta flex w-full items-center justify-between rounded-full bg-(--nav-primary) py-2 pl-6 pr-2 text-base font-semibold text-(--nav-on-primary) shadow-[inset_0_1px_0_rgb(var(--nav-light-rgb)/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--nav-light)"
                    >
                      Let&apos;s talk
                      <span className="grid size-10 place-items-center rounded-full bg-(--nav-on-primary) text-(--nav-primary)">
                        <ArrowRight size={18} />
                      </span>
                    </Link>
                  </div>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}