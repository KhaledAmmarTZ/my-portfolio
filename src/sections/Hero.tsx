"use client";

import Button from "@/components/ui/Button";
import RightSidebar from "@/components/RightSidebar";
import { useEffect, useRef, useState } from "react";
import { Wix_Madefor_Text } from "next/font/google";

/* ------------------------------------------------------------------
   Font (same one used in Figma: "Wix Madefor Text", weight 800)
------------------------------------------------------------------- */
const wix = Wix_Madefor_Text({
  subsets: ["latin"],
  weight: "800",
  display: "swap",
});

/* ------------------------------------------------------------------
   Tweakables
------------------------------------------------------------------- */
const GOLD = "#FF7A3D";
const MUTED = "color-mix(in srgb, var(--foreground) 68%, transparent)";
const GOLD_INK = "color-mix(in srgb, #FF7A3D 62%, var(--foreground))";

// ASSETS, stacked bottom -> top:
//  1. PHOTO    -> full back image (fills the whole stage)
//  2. CUTOUT   -> colour image inside the white-outlined window (UNDER the word)
//  3. CUTOUT2  -> person in front of the word (OVER the word)
const PHOTO_SRC = "/images/hero-photo.png";
const CUTOUT_SRC = "/images/hero-cutout.png";
const CUTOUT2_SRC = "/images/hero-cutout2.png";

// White outline of the colour window (Figma frame 500 x 667, in % of the photo stage).
// The three PNGs are full-frame, so only the outline needs this position.
const WINDOW = { left: 24.414, top: 12.36, width: 45.19, height: 63.2 };

// Wait for the navbar logo intro (first visit only) before the letters drop.
// Navbar intro = 1400ms hold + 1500ms glide. Set to 0 if you remove the intro.
const INTRO_WAIT_MS = 2700;
const LETTER_STAGGER_MS = 110;

// Vertical centre of the big word inside the photo stage (Figma: ~28%)
const WORD_TOP = "28%";

const WORDS = ["PORT", "FOLIO"];

// Where each of the 9 letters starts before it is "placed"
const FROM = [
  { dx: "-1.1em", dy: "-2.6em", r: "-38deg" },
  { dx: "0.9em", dy: "-3.2em", r: "26deg" },
  { dx: "-0.5em", dy: "-2.2em", r: "-22deg" },
  { dx: "1.2em", dy: "-2.9em", r: "42deg" },
  { dx: "-1.3em", dy: "-3.4em", r: "-30deg" },
  { dx: "0.6em", dy: "-2.4em", r: "18deg" },
  { dx: "-0.9em", dy: "-3.0em", r: "-44deg" },
  { dx: "1.1em", dy: "-2.7em", r: "24deg" },
  { dx: "-0.4em", dy: "-3.3em", r: "-16deg" },
];

/* ------------------------------------------------------------------
   The giant word, letter by letter (so each letter can drop in)
------------------------------------------------------------------- */
function Letters() {
  let n = 0;
  return (
    <>
      {WORDS.map((word) => (
        <span key={word} className="flex">
          {word.split("").map((ch) => {
            const i = n++;
            const f = FROM[i];
            return (
              <span
                key={i}
                className="hx-letter"
                style={
                  {
                    "--i": i,
                    "--dx": f.dx,
                    "--dy": f.dy,
                    "--r": f.r,
                  } as React.CSSProperties
                }
              >
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

export default function Hero() {
  const [showCvModal, setShowCvModal] = useState(false);
  const [go, setGo] = useState(false);

  const wordRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0.5, y: 0.5 }); // 0..1 inside the word
  const lastMove = useRef(0);
  const visible = useRef(true);

  const handleDownloadCV = () => {
    const link = document.createElement("a");

    link.href = "/cv/Khaled-Ammar-CV.pdf";
    link.download = "Khaled-Ammar-CV.pdf";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setShowCvModal(false);
  };

  /* ---------- Start the entrance (after navbar intro on 1st visit) ---------- */
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("logo-intro-seen") === "1";
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = seen || reduce || window.scrollY > 32 ? 150 : INTRO_WAIT_MS;
    const t = setTimeout(() => setGo(true), wait);
    return () => clearTimeout(t);
  }, []);

  /* ---------- Spotlight: follows pointer, drifts on its own when idle ---------- */
  useEffect(() => {
    const el = wordRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pos = { x: 0.5, y: 0.5 };
    let raf = 0;

    const write = () => {
      el.style.setProperty("--mx", `${pos.x * el.clientWidth}px`);
      el.style.setProperty("--my", `${pos.y * el.clientHeight}px`);
    };
    write();
    if (reduce) return;

    const io = new IntersectionObserver(
      ([entry]) => (visible.current = entry.isIntersecting)
    );
    io.observe(el);

    const tick = (t: number) => {
      if (visible.current) {
        if (performance.now() - lastMove.current > 2500) {
          target.current.x = 0.5 + 0.55 * Math.sin(t / 3200);
          target.current.y = 0.5 + 0.3 * Math.sin(t / 2300 + 1);
        }
        pos.x += (target.current.x - pos.x) * 0.07;
        pos.y += (target.current.y - pos.y) * 0.07;
        write();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = wordRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    target.current = {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    };
    lastMove.current = performance.now();
  };

  /* Close CV modal with Escape */
  useEffect(() => {
    if (!showCvModal) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setShowCvModal(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showCvModal]);

  return (
    <section
      id="home"
      onPointerMove={onPointerMove}
      className={`hx-section relative min-h-svh overflow-hidden ${go ? "hx-go" : ""}`}
    >
      {/* ================= STYLES ================= */}
      <style>{`
        /* ---- Theme backdrop ----
           Uses the site's own --background (white in light mode, dark in dark mode).
           The four edge fades use the same colour, so they always blend in. */
        .hx-section{
          --hero-bg: var(--background, #fff);
          --hero-bg-0: color-mix(in srgb, var(--background, #fff) 0%, transparent);
          background: var(--hero-bg);
        }

        /* ---- Sizing: --w = photo stage width, --fs = giant word font-size ---- */
        .hx-root{
          --w: clamp(240px, min(39vw, 54svh), 640px);
          --fs: min(12.6vw, 15.5rem);
          --hx-r: clamp(180px, 30vw, 520px); /* spotlight radius */
        }
        @media (max-width: 639px){
          .hx-root{
            --w: clamp(220px, min(72vw, 46svh), 420px);
            --fs: 14.5vw;
            --hx-r: clamp(140px, 45vw, 260px);
          }
        }

        /* ---- Photo stage (Figma frame 500 x 667) ---- */
        .hx-stage{
          position: relative;
          flex: none;
          width: var(--w);
          aspect-ratio: 500 / 667;
        }
        .hx-fill{ position:absolute; inset:0; }
        .hx-img{
          position:absolute; inset:0;
          width:100%; height:100%;
          object-fit:cover;
          user-select:none; pointer-events:none;
        }

        /* 1) base photo in black & white */
        .hx-gray{ filter: grayscale(1); }

        /* 2) white 1.5px outline of the colour window (Figma: outside stroke) */
        .hx-outline{
          position:absolute;
          left:${WINDOW.left}%; top:${WINDOW.top}%;
          width:${WINDOW.width}%; height:${WINDOW.height}%;
          outline:1.5px solid #fff;
          pointer-events:none;
        }

        /* 3) four edge fades (con 1 - con 4) -> always the current backdrop colour */
        .hx-fade{ position:absolute; pointer-events:none; }
        .hx-fade-t{ left:0; right:0; top:0;    height:13.2%; background:linear-gradient(to bottom, var(--hero-bg), var(--hero-bg-0)); }
        .hx-fade-b{ left:0; right:0; bottom:0; height:13.2%; background:linear-gradient(to top,    var(--hero-bg), var(--hero-bg-0)); }
        .hx-fade-l{ top:0; bottom:0; left:0;   width:17.6%;  background:linear-gradient(to right,  var(--hero-bg), var(--hero-bg-0)); }
        .hx-fade-r{ top:0; bottom:0; right:0;  width:17.6%;  background:linear-gradient(to left,   var(--hero-bg), var(--hero-bg-0)); }

        /* 4) the giant word */
        .hx-word{
          position:absolute;
          left:50%; top:${WORD_TOP};
          transform: translate(-50%, -50%);
          width:max-content;
          font-size: var(--fs);
          font-weight: 800;
          line-height: 1;
          letter-spacing: -0.09em;
          user-select:none;
          pointer-events:none;
        }
        .hx-base,
        .hx-lit{
          display:flex;
          flex-wrap:nowrap;
          white-space:nowrap;
        }
        .hx-base{ color: var(--foreground); }

        /* Gold copy of the word, revealed only under the spotlight */
        .hx-lit{
          position:absolute; inset:0;
          color: ${GOLD};
          overflow: visible;
          -webkit-mask-image: radial-gradient(
            circle var(--hx-r) at var(--mx, 50%) var(--my, 50%),
            #000 0%,
            transparent 100%
          );
          mask-image: radial-gradient(
            circle var(--hx-r) at var(--mx, 50%) var(--my, 50%),
            #000 0%,
            transparent 100%
          );
        }

        /* ---- Info row overlaps the faded bottom of the photo ---- */
        .hx-info{ margin-top: calc(var(--w) * -0.2); }
        @media (max-width: 639px){
          .hx-info{ margin-top: calc(var(--w) * -0.08); }
        }

        /* ---- Entrance ---- */
        .hx-letter{ display:inline-block; opacity:0; will-change:transform; }
        .hx-go .hx-letter{
          animation: hx-place 1.15s cubic-bezier(.2,.9,.25,1) both;
          animation-delay: calc(var(--i) * ${LETTER_STAGGER_MS}ms);
        }
        @keyframes hx-place{
          0%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1.35)}
          55%{opacity:1}
          78%{transform:translate(0,.035em) rotate(calc(var(--r) * -.06)) scale(.985)}
          100%{opacity:1;transform:none}
        }

        .hx-fadein{ opacity:0; }
        .hx-go .hx-fadein{ animation: hx-fade 1.1s ease-out both; }
        @keyframes hx-fade{ from{opacity:0} to{opacity:1} }

        .hx-rise{ opacity:0; }
        .hx-go .hx-rise{
          animation: hx-rise .9s cubic-bezier(.22,1,.36,1) both;
          animation-delay: calc(9 * ${LETTER_STAGGER_MS}ms + 500ms);
        }
        @keyframes hx-rise{ from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:none} }

        @media (prefers-reduced-motion: reduce){
          .hx-letter,.hx-rise,.hx-fadein{ opacity:1!important; animation:none!important; transform:none!important; }
        }
      `}</style>

      {/* Desktop social sidebar: absolute, so it does not affect the layout */}
      <aside className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-4 lg:flex xl:right-8">
        <RightSidebar />
      </aside>

      {/* ================= CONTENT ================= */}
      <div className="hx-root relative z-10 mx-auto flex min-h-svh max-w-[1800px] flex-col items-center px-5 pb-8 pt-24 sm:px-8">
        {/* ---------- PHOTO STAGE ---------- */}
        <div className="hx-stage">
          {/* Layers 1-3: photo, cutout (colour window), edge fades */}
          <div className="hx-fill hx-fadein">
            {/* 1. hero-photo (full back) */}
            <img
              src={PHOTO_SRC}
              alt="Khaled Ammar"
              draggable={false}
              className="hx-img hx-gray"
            />

            {/* 2. hero-cutout (under the word) */}
            <img
              aria-hidden
              src={CUTOUT_SRC}
              alt=""
              draggable={false}
              className="hx-img"
            />
            <i aria-hidden className="hx-outline" />

            {/* Edge fades (blend the photo into the background colour) */}
            <i className="hx-fade hx-fade-t" />
            <i className="hx-fade hx-fade-b" />
            <i className="hx-fade hx-fade-l" />
            <i className="hx-fade hx-fade-r" />
          </div>

          {/* 4. PORTFOLIO (above photo + cutout) */}
          <div ref={wordRef} aria-hidden className={`hx-word ${wix.className}`}>
            {/* Base layer */}
            <div className="hx-base">
              <Letters />
            </div>

            {/* Gold layer, revealed only under the spotlight */}
            <div className="hx-lit">
              <Letters />
            </div>
          </div>

          {/* 5. hero-cutout2 (in front of the word) */}
          <img
            aria-hidden
            src={CUTOUT2_SRC}
            alt=""
            draggable={false}
            className="hx-img hx-fadein"
          />
        </div>

        {/* ---------- NAME, ROLE, ACTIONS ---------- */}
        <div className="hx-info hx-rise relative z-20 grid w-full gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="text-center lg:text-left">
            <p className="text-base sm:text-lg" style={{ color: MUTED }}>
              Hello, I&apos;m
            </p>

            <h1
              className="mt-1 font-bold leading-none tracking-tight text-(--foreground)"
              style={{ fontSize: "clamp(2.5rem, 3.4vw + 1rem, 5rem)" }}
            >
              Khaled Ammar
            </h1>

            <p
              className="mt-3 text-lg font-semibold sm:text-xl lg:text-2xl"
              style={{ color: GOLD_INK }}
            >
              I design meaningful digital experiences and bring them to life through code
            </p>
          </div>

          <div className="flex flex-col items-center gap-5 lg:items-end">
            <div className="flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center lg:justify-end">
              <div className="w-full sm:w-auto">
                <Button
                  text="View My Work"
                  variant="gold"
                  iconPosition="right"
                  normalIcon="/icons/right.svg"
                  pressedIcon="/icons/right.svg"
                  fullWidth
                  href="/projects"
                />
              </div>

              <div className="w-full sm:w-auto">
                <Button
                  text="Download CV"
                  variant="dark"
                  iconPosition="left"
                  normalIcon="/icons/download.svg"
                  pressedIcon="/icons/gold_download.svg"
                  fullWidth
                  onClick={() => setShowCvModal(true)}
                />
              </div>
            </div>

            {/* Socials below desktop */}
            <div className="flex gap-3 lg:hidden">
              <RightSidebar mobile />
            </div>
          </div>
        </div>
      </div>

      {/* ================= CV DOWNLOAD MODAL ================= */}
      {showCvModal && (
        <div
          className="fixed inset-0 z-999 flex items-center justify-center px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close CV download dialog"
            className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCvModal(false)}
          />

          {/* Modal */}
          <div
            className="relative z-10 w-full max-w-md rounded-2xl border p-7 shadow-2xl"
            style={{
              background: "var(--background, #111116)",
              borderColor: "color-mix(in srgb, var(--foreground) 14%, transparent)",
            }}
          >
            <button
              type="button"
              onClick={() => setShowCvModal(false)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]"
              style={{ color: MUTED }}
            >
              <span className="text-xl leading-none">×</span>
            </button>

            <div
              className="mb-5 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: `color-mix(in srgb, ${GOLD} 15%, transparent)` }}
            >
              <img src="/icons/gold_download.svg" alt="" className="h-6 w-6" />
            </div>

            <h2
              id="cv-modal-title"
              className="text-2xl font-bold text-(--foreground)"
            >
              Download Khaled&apos;s CV?
            </h2>

            <p className="mt-3 text-sm leading-6" style={{ color: MUTED }}>
              Would you like to download Khaled Ammar&apos;s CV as a PDF?
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setShowCvModal(false)}
                className="flex-1 rounded-xl border px-5 py-3 font-mono text-sm text-(--foreground) transition hover:bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]"
                style={{
                  borderColor: "color-mix(in srgb, var(--foreground) 18%, transparent)",
                }}
              >
                No
              </button>

              <button
                type="button"
                onClick={handleDownloadCV}
                className="flex-1 rounded-xl bg-[#FF7A3D] px-5 py-3 font-mono text-sm font-semibold text-[#0B0B0F] transition hover:bg-[#f79263] active:scale-[0.98]"
              >
                Yes, Download
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}