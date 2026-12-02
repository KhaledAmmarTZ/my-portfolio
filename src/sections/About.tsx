"use client";

import Button from "@/components/ui/Button";
import { useReducedMotion } from "framer-motion";
import { Code2, Film, PenTool, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const GOLD = "#D4AF37";
const MUTED = "color-mix(in srgb, var(--foreground) 68%, transparent)";
const GOLD_INK = "color-mix(in srgb, #D4AF37 62%, var(--foreground))";
const HAIR = "color-mix(in srgb, var(--foreground) 16%, transparent)";
const AUTO_MS = 4500;
const CELL = 9; // glyph grid size in px
const INVERT = false; // flip to true if your photo has a light background and a dark subject
const RAMP = "..:;/<>{}01";

const STATEMENT =
  "I'm Khaled Ammar, a UI/UX designer and frontend developer who turns complex ideas into simple, meaningful experiences.";
const WORDS = STATEMENT.split(" ");
const GOLD_WORDS = 3;

/* Each skill is a different way of "encoding" the portrait. */
const SKILLS = [
  { title: "UI/UX Design", glyph: "blocks", text: "Clear, usable interfaces shaped around real people.", Icon: PenTool },
  { title: "Frontend Development", glyph: "code", text: "Fast, responsive builds with modern web tools.", Icon: Code2 },
  { title: "Motion Graphic Design", glyph: "streaks", text: "Movement that explains ideas and adds personality.", Icon: Film },
  { title: "AI Exploration", glyph: "nodes", text: "Testing new tools to work smarter and build better.", Icon: Sparkles },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ================================================================== */
/*  GLYPH PORTRAIT: the photo, rebuilt from gold glyphs on a canvas.   */
/*  A magnifier lens reveals the real photo. Changing skill sends a    */
/*  ripple out of the lens that re-encodes the glyphs.                 */
/* ================================================================== */

function GlyphPortrait({ mode, reduce }: { mode: number; reduce: boolean | null }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const S = useRef({
    w: 0, h: 0, dpr: 1, cols: 0, rows: 0, R: 80,
    L: null as Float32Array | null, img: null as HTMLImageElement | null,
    ix: 0, iy: 0, iw: 0, ih: 0,
    lx: 0, ly: 0, tx: 0, ty: 0, px: 0, vel: 0, r: 80, tr: 80,
    inside: false, vis: true,
    cur: 0, prev: 0, t0: -1e9, ox: 0, oy: 0,
    draw: (() => {}) as (t: number) => void,
  });

  /* ripple: a skill change re-encodes the glyphs outward from the lens */
  useEffect(() => {
    const s = S.current;
    if (s.cur === mode) return;
    s.prev = s.cur;
    s.cur = mode;
    s.ox = s.lx;
    s.oy = s.ly;
    s.t0 = reduce ? -1e9 : performance.now();
    if (reduce) s.draw(performance.now());
  }, [mode, reduce]);

  useEffect(() => {
    const s = S.current;
    const c = cv.current!;
    const ctx = c.getContext("2d")!;

    const setup = () => {
      const r = wrap.current!.getBoundingClientRect();
      s.w = r.width;
      s.h = r.height;
      s.dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = s.w * s.dpr;
      c.height = s.h * s.dpr;
      s.cols = Math.ceil(s.w / CELL);
      s.rows = Math.ceil(s.h / CELL);
      s.R = Math.min(s.w, s.h) * 0.24;
      s.r = s.tr = s.R;
      if (!s.lx) (s.lx = s.tx = s.w / 2), (s.ly = s.ty = s.h * 0.4);
      const img = s.img;
      if (!img) return;
      const k = Math.max(s.w / img.width, s.h / img.height);
      s.iw = img.width * k;
      s.ih = img.height * k;
      s.ix = (s.w - s.iw) / 2;
      s.iy = 0; // object-top
      /* sample brightness per cell */
      const o = document.createElement("canvas");
      o.width = s.cols;
      o.height = s.rows;
      const oc = o.getContext("2d", { willReadFrequently: true })!;
      oc.drawImage(img, s.ix / CELL, s.iy / CELL, s.iw / CELL, s.ih / CELL);
      const d = oc.getImageData(0, 0, s.cols, s.rows).data;
      const n = s.cols * s.rows;
      const lum = new Float32Array(n);
      const al = new Float32Array(n);
      let lo = 1, hi = 0;
      for (let i = 0; i < n; i++) {
        al[i] = d[i * 4 + 3] / 255;
        lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
        if (al[i] > 0.5) (lo = Math.min(lo, lum[i])), (hi = Math.max(hi, lum[i]));
      }
      s.L = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = Math.pow(clamp((lum[i] - lo) / (hi - lo || 1)), 1.15);
        s.L[i] = al[i] * (INVERT ? 1 - x : x);
      }
    };

    s.draw = (now: number) => {
      if (!s.L) return;
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#0B0B0F";
      ctx.fillRect(0, 0, s.w, s.h);

      /* the lens wanders on its own until a pointer takes over */
      if (!s.inside && !reduce) {
        s.tx = s.w * 0.5 + Math.cos(now * 0.0006) * s.w * 0.26;
        s.ty = s.h * 0.42 + Math.sin(now * 0.0009) * s.h * 0.18;
      }
      const k = reduce ? 1 : 0.16;
      s.lx += (s.tx - s.lx) * k;
      s.ly += (s.ty - s.ly) * k;
      s.r += (s.tr - s.r) * 0.15;
      s.vel += (Math.abs(s.lx - s.px) - s.vel) * 0.2;
      s.px = s.lx;

      const reveal = (now - s.t0) * 0.8;
      ctx.fillStyle = GOLD;
      ctx.strokeStyle = GOLD;
      ctx.font = `${CELL}px ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const links: number[] = [];

      for (let j = 0; j < s.rows; j++) {
        for (let i = 0; i < s.cols; i++) {
          const l = s.L[j * s.cols + i];
          if (l < 0.04) continue;
          const x = i * CELL + CELL / 2;
          const y = j * CELL + CELL / 2;
          const d = Math.hypot(x - s.lx, y - s.ly);
          if (d < s.r) continue;
          const near = 1 - clamp((d - s.r) / 120);
          ctx.globalAlpha = (0.25 + 0.75 * l) * (0.55 + 0.45 * near);
          const m = Math.hypot(x - s.ox, y - s.oy) < reveal ? s.cur : s.prev;

          if (m === 0) {
            const z = CELL * (0.25 + 0.7 * l) * (1 + near * 0.3);
            ctx.fillRect(x - z / 2, y - z / 2, z, z);
          } else if (m === 1) {
            ctx.fillText(RAMP[Math.floor(l * (RAMP.length - 1))], x, y);
          } else if (m === 2) {
            const w = CELL * (0.4 + l * 2.4) + s.vel * 2;
            ctx.fillRect(x - w / 2, y + Math.sin(now * 0.003 + i * 0.35) * 2 * l - 0.8, w, 1.6);
          } else {
            const a = 0.5 + 0.5 * Math.sin(now * 0.003 + i * 7 + j * 13);
            ctx.beginPath();
            ctx.arc(x, y, CELL * 0.42 * l * (0.6 + 0.4 * a), 0, 6.283);
            ctx.fill();
            if ((i + j * 3) % 11 === 0 && d < s.r + 130) links.push(x, y);
          }
        }
      }

      /* AI mode: faint links from nearby nodes to the lens */
      if (links.length) {
        ctx.globalAlpha = 0.25;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        for (let q = 0; q < links.length; q += 2) (ctx.moveTo(links[q], links[q + 1]), ctx.lineTo(s.lx, s.ly));
        ctx.stroke();
      }

      /* the lens: real photo, slightly magnified */
      ctx.globalAlpha = 1;
      if (s.img) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(s.lx, s.ly, s.r, 0, 6.283);
        ctx.clip();
        ctx.translate(s.lx, s.ly);
        ctx.scale(1.18, 1.18);
        ctx.translate(-s.lx, -s.ly);
        ctx.drawImage(s.img, s.ix, s.iy, s.iw, s.ih);
        ctx.restore();
      }
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(s.lx, s.ly, s.r, 0, 6.283);
      for (let q = 0; q < 4; q++) {
        const ang = (q * Math.PI) / 2;
        ctx.moveTo(s.lx + Math.cos(ang) * s.r, s.ly + Math.sin(ang) * s.r);
        ctx.lineTo(s.lx + Math.cos(ang) * (s.r + 9), s.ly + Math.sin(ang) * (s.r + 9));
      }
      ctx.stroke();
    };

    const img = new window.Image();
    img.src = "/images/profile.png";
    img.onload = () => {
      s.img = img;
      setup();
      if (reduce) s.draw(performance.now());
    };
    setup();

    const ro = new ResizeObserver(() => (setup(), reduce && s.draw(performance.now())));
    ro.observe(wrap.current!);
    const io = new IntersectionObserver(([e]) => (s.vis = e.isIntersecting));
    io.observe(wrap.current!);

    const place = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      s.tx = e.clientX - r.left;
      s.ty = e.clientY - r.top;
      s.inside = true;
      if (reduce) s.draw(performance.now());
    };
    const down = (e: PointerEvent) => ((s.tr = s.R * 1.55), place(e));
    const up = () => (s.tr = s.R);
    const leave = () => ((s.inside = false), (s.tr = s.R));
    c.addEventListener("pointermove", place);
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointerleave", leave);

    let raf = 0;
    const loop = (t: number) => {
      if (s.vis) s.draw(t);
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      c.removeEventListener("pointermove", place);
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointerleave", leave);
    };
  }, [reduce]);

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden rounded-sm" style={{ background: "#0B0B0F" }}>
      <canvas
        ref={cv}
        role="img"
        aria-label="Portrait of Khaled Ammar drawn from gold glyphs. Move the pointer to reveal the photo."
        className="size-full cursor-none"
        style={{ touchAction: "pan-y" }}
      />
    </div>
  );
}

/* ================================================================== */
/*  SECTION                                                            */
/* ================================================================== */

export default function About() {
  const reduce = useReducedMotion();
  const stRef = useRef<HTMLHeadingElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  /* statement: words light up as it scrolls into view */
  useEffect(() => {
    const st = stRef.current;
    if (!st) return;
    if (reduce) return void st.style.setProperty("--p", "1");
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = st.getBoundingClientRect();
      st.style.setProperty("--p", clamp((vh * 0.85 - r.top) / (vh * 0.3 + r.height)).toFixed(3));
    };
    const onScroll = () => void (raf || (raf = requestAnimationFrame(update)));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduce]);

  /* skills cycle on their own until the visitor picks one */
  useEffect(() => {
    if (!auto || reduce) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % SKILLS.length), AUTO_MS);
    return () => clearTimeout(id);
  }, [auto, active, reduce]);

  const pick = (i: number) => (setAuto(false), setActive(i));

  return (
    <section id="about" className="relative w-full overflow-x-clip px-4 py-24 sm:px-8 md:px-12 lg:px-16 lg:py-32 xl:px-20">
      <style>{`
        @keyframes ab-prog{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes ab-shine{to{background-position:-200% 0}}
        .ab-prog{transform-origin:left;animation:ab-prog ${AUTO_MS}ms linear both}
        .ab-t{display:inline-block;transition:letter-spacing .5s,transform .5s,opacity .3s}
        .ab-t0.on{outline:1px dashed ${GOLD};outline-offset:8px}
        .ab-t1.on{font-family:ui-monospace,SFMono-Regular,monospace;letter-spacing:-.045em}
        .ab-t2.on{font-style:italic;letter-spacing:.035em;transform:skewX(-8deg) translateX(6px)}
        .ab-t3.on{background:linear-gradient(90deg,${GOLD},var(--foreground),${GOLD}) 0 0/200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:ab-shine 2.4s linear infinite}
        @media (prefers-reduced-motion: reduce){.ab-prog,.ab-t3.on{animation:none}.ab-t{transition:none}}
      `}</style>

      <div className="mx-auto grid w-full items-start gap-x-14 gap-y-12 lg:grid-cols-12">
        {/* ================= STATEMENT ================= */}
        <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <h2
            ref={stRef}
            className="font-bold leading-[1.12] tracking-tight text-(--foreground)"
            style={{ fontSize: "clamp(2rem, 3vw + 1rem, 3.75rem)", "--n": WORDS.length } as React.CSSProperties}
          >
            {WORDS.map((w, i) => (
              <span
                key={i}
                className="mr-[.25em] inline-block"
                style={{
                  "--i": i,
                  opacity: "calc(.16 + clamp(0, calc(var(--p, 0) * var(--n) - var(--i)), 1) * .84)",
                  color: i >= WORDS.length - GOLD_WORDS ? GOLD_INK : undefined,
                } as React.CSSProperties}
              >
                {w}
              </span>
            ))}
          </h2>
          <p className="mt-8 max-w-xl text-base leading-7 sm:text-lg sm:leading-8" style={{ color: MUTED }}>
            I&apos;m passionate about digital experiences that are intuitive, visually engaging, and purposeful. I enjoy turning ideas into simple interfaces and bringing those designs to life with modern frontend technologies.
          </p>
        </div>

        {/* ================= GLYPH PORTRAIT ================= */}
        <div className="flex justify-center pb-4 pt-2 lg:sticky lg:top-24 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:self-start">
          <figure className="w-[min(76vw,21rem)] sm:w-88">
            <div className="relative aspect-4/5 w-full">
              <GlyphPortrait mode={active} reduce={reduce} />
              {["-left-2 -top-2 border-l-2 border-t-2", "-right-2 -top-2 border-r-2 border-t-2", "-left-2 -bottom-2 border-b-2 border-l-2", "-right-2 -bottom-2 border-b-2 border-r-2"].map((p) => (
                <span key={p} aria-hidden className={`pointer-events-none absolute size-5 ${p}`} style={{ borderColor: GOLD }} />
              ))}
            </div>
            <figcaption className="mt-5 flex justify-between gap-3 font-mono text-[11px]" style={{ color: MUTED }}>
              <span>
                Drawn as <span style={{ color: GOLD_INK }}>{SKILLS[active].glyph}</span>
              </span>
              <span>Move to inspect. Hold to magnify.</span>
            </figcaption>
          </figure>
        </div>

        {/* ================= SKILLS ================= */}
        <ul className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2">
          {SKILLS.map(({ title, text, Icon }, i) => {
            const on = active === i;
            return (
              <li key={title} className="border-t last:border-b" style={{ borderColor: HAIR }}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(i)}
                  onFocus={() => pick(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                  className="relative flex w-full items-center gap-5 px-1 py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] sm:gap-7 sm:py-7"
                >
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-300"
                    style={{ borderColor: `color-mix(in srgb, ${GOLD} 50%, transparent)`, color: on ? "#0B0B0F" : GOLD_INK, background: on ? GOLD : "transparent" }}
                  >
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`ab-t ab-t${i} ${on ? "on" : ""} font-bold leading-tight tracking-tight text-(--foreground)`}
                      style={{ fontSize: "clamp(1.75rem, 2.4vw + 1rem, 3rem)", opacity: on ? 1 : 0.38 }}
                    >
                      {title}
                    </span>
                    <span className="mt-2 block max-w-md text-base leading-7 transition-opacity duration-300" style={{ color: MUTED, opacity: on ? 1 : 0.5 }}>
                      {text}
                    </span>
                  </span>
                  {on && auto && !reduce && <span key={active} aria-hidden className="ab-prog absolute inset-x-0 bottom-0 h-0.5" style={{ background: GOLD }} />}
                </button>
              </li>
            );
          })}
        </ul>

        {/* ================= CTA ================= */}
        <div className="w-full max-w-sm sm:w-auto sm:max-w-none lg:col-span-7 lg:col-start-1 lg:row-start-3">
          <Button text="More About Me" variant="gold" iconPosition="right" normalIcon="/icons/right.svg" pressedIcon="/icons/right.svg" fullWidth href="/about" />
        </div>
      </div>
    </section>
  );
}