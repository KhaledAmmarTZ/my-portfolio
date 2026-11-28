"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Geometry – everything is drawn in real 390 × 844 phone coordinates   */
/* and the whole stage is scaled to fit the column.                     */
/* ------------------------------------------------------------------ */
const W = 390;
const H = 844;
const PAD_L = 72;
const PAD_T = 64;
const PAD_R = 32;
const PAD_B = 24;
const STAGE_W = PAD_L + W + PAD_R;
const STAGE_H = PAD_T + H + PAD_B;

// y positions of the 16px gaps between blocks (blocks are placed from these)
const GAPS = [250, 356, 472, 606, 702];
const GAP = 16;

// Timeline (ms). Step n becomes active at STEP_TIMES[n]. Steps are cumulative.
// 0 phone in · 1 width · 2 height · 3 margins · 4 gaps · 5 wrap-up
const STEP_TIMES = [400, 1300, 2500, 3700, 5000, 6500];

const GREEN = "#16A34A";
const ORANGE = "#EA580C";

const STATS = [
  { n: 390, u: "px", l: "Screen width", at: 1, color: GREEN },
  { n: 844, u: "px", l: "Screen height", at: 2, color: GREEN },
  { n: 20, u: "px", l: "Gutter", at: 3, color: GREEN },
  { n: 20, u: "px", l: "Margin", at: 3, color: GREEN },
  { n: 16, u: "px", l: "Section gap", at: 4, color: ORANGE },
];

/* ------------------------------------------------------------------ */
/* Hooks                                                                */
/* ------------------------------------------------------------------ */
function useCount(target: number, active: boolean, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) {
      setV(0);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target, ms]);
  return v;
}

/* ------------------------------------------------------------------ */
/* Stat card (left column)                                              */
/* ------------------------------------------------------------------ */
function StatCard({
  n,
  u,
  l,
  color,
  active,
}: {
  n: number;
  u: string;
  l: string;
  color: string;
  active: boolean;
}) {
  const v = useCount(n, active, 800);
  return (
    <div
      className="rounded-lg border bg-white p-3 text-center transition-all duration-500 ease-out sm:p-4"
      style={{
        borderColor: active ? color : "#E2E8F0",
        opacity: active ? 1 : 0.45,
        transform: active ? "translateY(-4px)" : "translateY(0)",
        boxShadow: active ? `0 12px 28px -12px ${color}66` : "none",
      }}
    >
      <p className="text-xl font-bold tabular-nums text-[#0F172A] sm:text-2xl">
        {v} {u}
      </p>
      <p className="text-sm text-[#4B5563]">{l}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The phone screen (a faithful, simplified copy of the Figma home)     */
/* ------------------------------------------------------------------ */
function HomeScreen({ barsOn }: { barsOn: boolean }) {
  const blocks = {
    actions: GAPS[0] + GAP,
    tools: GAPS[1] + GAP,
    pred: GAPS[2] + GAP,
    model: GAPS[3] + GAP,
    farm: GAPS[4] + GAP,
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-white" style={{ borderRadius: 44 }}>
      {/* header */}
      <div
        className="absolute left-0 top-0 w-full"
        style={{ height: GAPS[0], background: "linear-gradient(135deg,#052E10,#16A34A)" }}
      >
        <div className="flex items-center justify-between px-6 pt-3 text-xs text-white/90">
          <span>9:41</span>
          <span className="h-6 w-24 rounded-full bg-black" />
          <span>●●●</span>
        </div>
        <div className="mt-5 flex items-center justify-between px-5">
          <div className="h-12 w-12 rounded-full border border-[#16A34A] bg-white/20" />
          <div>
            <p className="text-sm text-white">Good morning 🌱</p>
            <p className="text-2xl font-bold text-white">Khaled</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 text-white">
            🔔
          </div>
        </div>
        <div className="mx-5 mt-4 flex items-center justify-between rounded-3xl bg-white/10 p-4 text-white">
          <div>
            <p className="text-xs">Chittagong, Bangladesh</p>
            <p className="mt-1 text-4xl leading-none">
              28°C <span className="text-sm">Partly Cloudy</span>
            </p>
            <p className="mt-2 text-xs">Humidity 72% · Wind 12 km/h</p>
          </div>
          <span className="text-4xl">⛅</span>
        </div>
      </div>

      {/* actions */}
      <div className="absolute left-5 flex gap-4" style={{ top: blocks.actions, width: 350, height: 90 }}>
        <div
          className="flex flex-1 items-center gap-3 rounded-2xl p-4"
          style={{ background: "linear-gradient(135deg,#052E10,#16A34A)" }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">✨</span>
          <div>
            <p className="text-sm font-bold text-white">New Prediction</p>
            <p className="text-xs text-[#B9F8CF]">AI-powered</p>
          </div>
        </div>
        <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0FDF4]">📚</span>
          <p className="text-sm font-bold text-[#0F172A]">Knowledge Hub</p>
        </div>
      </div>

      {/* quick tools */}
      <div className="absolute left-5" style={{ top: blocks.tools, width: 350, height: 100 }}>
        <div className="flex justify-between">
          <p className="font-bold text-[#101828]">AI Quick Tools</p>
          <p className="text-sm text-[#00A63E]">See all</p>
        </div>
        <div className="mt-2 flex justify-between">
          {[
            ["🌱", "Crop Rec.", "#F0FDF4"],
            ["🍃", "Disease AI", "#FEF2F2"],
            ["⛅", "Weather", "#EFF6FF"],
            ["📈", "Market", "#FFF7ED"],
          ].map(([e, t, bg]) => (
            <div key={t} className="flex flex-1 flex-col items-center gap-1">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm"
                style={{ background: bg }}
              >
                {e}
              </span>
              <span className="text-xs text-[#364153]">{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* latest prediction */}
      <div
        className="absolute left-5 rounded-2xl border border-slate-200 p-4"
        style={{ top: blocks.pred, width: 350, height: 118 }}
      >
        <div className="flex items-center justify-between">
          <p className="font-bold text-[#0F172A]">Latest Prediction</p>
          <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-xs font-semibold text-[#008236]">
            Healthy
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0FDF4] text-2xl">
            🌾
          </span>
          <div className="flex-1">
            <p className="font-bold text-[#0F172A]">Rice</p>
            <p className="text-sm text-[#64748B]">My Farm · Aug 20, 2026</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[#16A34A]">86%</p>
            <p className="text-xs text-[#64748B]">Confidence</p>
          </div>
        </div>
      </div>

      {/* AI model */}
      <div
        className="absolute left-5 flex items-center gap-3 rounded-2xl px-5"
        style={{
          top: blocks.model,
          width: 350,
          height: 80,
          background: "linear-gradient(135deg,#052E10,#16A34A)",
        }}
      >
        <span className="h-12 w-12 rounded-xl bg-white" />
        <div className="flex-1">
          <p className="text-sm font-bold text-white">NatureVerse AI Model</p>
          <p className="text-xs text-[#B9F8CF]">Trained on 2M+ farm data points.</p>
        </div>
        <span className="text-[#7BF1A8]">›</span>
      </div>

      {/* my farm */}
      <div className="absolute left-5" style={{ top: blocks.farm, width: 350 }}>
        <div className="flex justify-between">
          <p className="font-bold text-[#0F172A]">My Farm</p>
          <p className="text-sm font-semibold text-[#16A34A]">Manage</p>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0FDF4] text-2xl">
            🌽
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold text-[#0F172A]">Maize (Hybrid)</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#16A34A] transition-[width] duration-1600 ease-out"
                style={{ width: barsOn ? "78%" : "0%", transitionDelay: "700ms" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* bottom nav */}
      <div className="absolute bottom-0 left-0 flex h-23 w-full justify-around rounded-t-[44px] border-t border-[#16A34A]/30 bg-white/95 px-5 pt-3 text-center text-[10px] font-medium">
        {["Home", "AI Tools", "Community", "History", "Profile"].map((t, i) => (
          <div key={t} className="flex w-13.5 flex-col items-center gap-1">
            <span
              className="h-7 w-7 rounded-lg"
              style={{ background: i === 0 ? "linear-gradient(137deg,#16A34A,#0D672E)" : "#E2E8F0" }}
            />
            <span style={{ color: i === 0 ? "#00A63E" : "#000" }}>{t}</span>
          </div>
        ))}
      </div>
      <div className="absolute bottom-2 left-1/2 h-1 w-37.25 -translate-x-1/2 rounded-full bg-[#C4C4C4]" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */
export default function MeasurementSection({ title = "NatureVerse" }: { title?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(-1);
  const [run, setRun] = useState(0);

  // fit stage to its column (on phones the column is full-bleed, see JSX)
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setScale(Math.min(0.85, w / STAGE_W));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  // start when the phone stage (not the whole section) scrolls into view
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // timeline
  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(5);
      return;
    }
    const ids = STEP_TIMES.map((t, i) => window.setTimeout(() => setStep(i), t));
    return () => ids.forEach(clearTimeout);
  }, [visible, run]);

  const replay = useCallback(() => {
    setStep(-1);
    window.setTimeout(() => setRun((r) => r + 1), 450);
  }, []);

  const on = (n: number) => step >= n;
  const ease = "cubic-bezier(.2,.8,.2,1)";

  // labels are drawn in phone coordinates and scaled down, so enlarge them when the stage is small
  const k = scale < 0.8 ? 1.3 : 1;

  const widthCount = useCount(W, on(1), 1000);
  const heightCount = useCount(H, on(2), 1000);
  const marginCount = useCount(20, on(3), 700);
  const gapCount = useCount(16, on(4), 700);

  const line = (color: string): React.CSSProperties => ({ background: color, borderRadius: 2 });
  const pill = (bg: string, fg: string): React.CSSProperties => ({
    background: bg,
    color: fg,
    borderRadius: 999,
    padding: "4px 12px",
    fontSize: 18 * k,
    fontWeight: 600,
    whiteSpace: "nowrap",
  });

  return (
    <section className="overflow-hidden py-14 sm:py-20">
      <div className="mx-auto grid w-full max-w-[1728px] grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:gap-12 lg:px-24">
        {/* ------------ text + stat cards ------------ */}
        <div className="min-w-0 space-y-5 sm:space-y-6">
          <div className="flex items-center gap-2">
            <span className="h-1 w-4 rounded-full bg-[#16A34A]" />
            <span className="text-sm font-semibold uppercase text-[#16A34A]">
              07 · Mobile screen measurement
            </span>
          </div>
          <h2 className="font-(family-name:--font-yeseva) text-4xl leading-[1.15] text-[#0F172A] sm:text-5xl">
            Measuring the Mobile Canvas
          </h2>
          <p className="text-lg leading-8 text-[#4B5563] sm:text-xl sm:leading-9">
            {title} is built for a standard mobile screen. This section breaks down the core
            dimensions used across the app: screen size, content gutter, section margins, and the
            spacing between major UI blocks.
          </p>

          <p className="pt-2 text-sm font-bold uppercase text-[#16A34A]">Dimensional breakdown</p>
          <h3 className="font-(family-name:--font-yeseva) text-2xl text-[#0F172A] sm:text-3xl">
            The 390 × 844 Canvas
          </h3>
          <p className="text-base leading-7 text-[#4B5563] sm:text-lg sm:leading-8">
            Every screen is anchored by a 20 px gutter, 20 px section margins, and a consistent 16 px
            gap between major content blocks. This rhythm keeps the interface calm while preserving
            enough room for touch targets, soil data, and diagnostic imagery.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3 sm:gap-4">
            {STATS.map((s) => (
              <StatCard key={s.l} {...s} active={on(s.at)} />
            ))}
          </div>

          <button
            type="button"
            onClick={replay}
            className="rounded-full border border-[#052E10]/25 px-5 py-2 text-sm font-semibold text-[#052E10] transition hover:border-[#16A34A] hover:text-[#16A34A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
          >
            ↻ Replay measurements
          </button>
        </div>

        {/* ------------ animated stage ------------ */}
        {/* full-bleed on phones (cancels the page padding) so the stage can use the whole screen width */}
        <div ref={boxRef} className="-mx-5 min-w-0 sm:mx-0">
          <div className="mx-auto" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
            <div
              style={{
                width: STAGE_W,
                height: STAGE_H,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                position: "relative",
                backgroundImage: "radial-gradient(rgba(5,46,16,.18) 1.2px, transparent 1.6px)",
                backgroundSize: "24px 24px",
                borderRadius: 32,
              }}
            >
              <div style={{ position: "absolute", left: PAD_L, top: PAD_T, width: W, height: H }}>
                {/* phone */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 44,
                    background: "#fff",
                    boxShadow: on(5)
                      ? `0 0 0 12px #111, 0 0 0 14px #444, 0 0 0 22px ${GREEN}40, 0 40px 80px -20px #052E1066`
                      : "0 0 0 12px #111, 0 0 0 14px #444, 0 40px 80px -20px #052E1055",
                    opacity: on(0) ? 1 : 0,
                    transform: on(0) ? "translateY(0) rotate(0)" : "translateY(48px) rotate(-3deg)",
                    transition: `opacity 700ms ${ease}, transform 1000ms ${ease}, box-shadow 800ms ease`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      opacity: on(0) ? 1 : 0,
                      transition: "opacity 800ms ease 350ms",
                    }}
                  >
                    <HomeScreen barsOn={on(0)} />
                  </div>
                </div>

                {/* annotation layer */}
                <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
                  {/* ---------- WIDTH ---------- */}
                  {[0, W].map((x) => (
                    <div
                      key={x}
                      style={{
                        position: "absolute",
                        left: x - 0.5,
                        top: -34,
                        width: 1,
                        height: 34,
                        background: `${GREEN}80`,
                        transformOrigin: "bottom",
                        transform: on(1) ? "scaleY(1)" : "scaleY(0)",
                        transition: `transform 500ms ${ease}`,
                      }}
                    />
                  ))}
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: -24,
                      width: W,
                      height: 4,
                      ...line(GREEN),
                      transformOrigin: "left",
                      transform: on(1) ? "scaleX(1)" : "scaleX(0)",
                      transition: `transform 1000ms ${ease} 150ms`,
                    }}
                  />
                  <div
                    className="font-(family-name:--font-geist-mono)"
                    style={{
                      position: "absolute",
                      left: W / 2,
                      top: -64,
                      transform: `translateX(-50%) translateY(${on(1) ? 0 : 10}px)`,
                      opacity: on(1) ? 1 : 0,
                      transition: `all 600ms ${ease} 700ms`,
                      ...pill("#052E10", "#A7F3D0"),
                    }}
                  >
                    {widthCount}px width
                  </div>

                  {/* ---------- HEIGHT ---------- */}
                  {[0, H].map((y) => (
                    <div
                      key={y}
                      style={{
                        position: "absolute",
                        left: -40,
                        top: y - 0.5,
                        width: 40,
                        height: 1,
                        background: `${GREEN}80`,
                        transformOrigin: "right",
                        transform: on(2) ? "scaleX(1)" : "scaleX(0)",
                        transition: `transform 500ms ${ease}`,
                      }}
                    />
                  ))}
                  <div
                    style={{
                      position: "absolute",
                      left: -32,
                      top: 0,
                      width: 4,
                      height: H,
                      ...line(GREEN),
                      transformOrigin: "top",
                      transform: on(2) ? "scaleY(1)" : "scaleY(0)",
                      transition: `transform 1200ms ${ease} 150ms`,
                    }}
                  />
                  <div
                    className="font-(family-name:--font-geist-mono)"
                    style={{
                      position: "absolute",
                      left: -58,
                      top: H / 2,
                      transform: `translate(-50%,-50%) rotate(-90deg) translateY(${on(2) ? 0 : 10}px)`,
                      opacity: on(2) ? 1 : 0,
                      transition: `opacity 600ms ${ease} 800ms, transform 600ms ${ease} 800ms`,
                      ...pill("#052E10", "#A7F3D0"),
                    }}
                  >
                    {heightCount}px height
                  </div>

                  {/* ---------- MARGINS / GUTTER ---------- */}
                  {[0, W - 20].map((x, i) => (
                    <div
                      key={x}
                      style={{
                        position: "absolute",
                        left: x,
                        top: 0,
                        width: 20,
                        height: H,
                        background: `${GREEN}2E`,
                        borderLeft: i === 1 ? `1.5px dashed ${GREEN}` : undefined,
                        borderRight: i === 0 ? `1.5px dashed ${GREEN}` : undefined,
                        transformOrigin: "top",
                        transform: on(3) ? "scaleY(1)" : "scaleY(0)",
                        transition: `transform 1000ms ${ease} ${i * 150}ms`,
                      }}
                    />
                  ))}
                  {[10, W - 10].map((cx, i) => (
                    <div
                      key={cx}
                      className="font-(family-name:--font-geist-mono)"
                      style={{
                        position: "absolute",
                        left: cx,
                        top: 128,
                        transform: `translateX(-50%) scale(${on(3) ? 1 : 0.6})`,
                        opacity: on(3) ? 1 : 0,
                        transition: `all 500ms ${ease} ${600 + i * 150}ms`,
                        ...pill(GREEN, "#fff"),
                        fontSize: 16 * k,
                        padding: "3px 10px",
                        boxShadow: "0 6px 14px -6px #052E1099",
                      }}
                    >
                      {marginCount}
                    </div>
                  ))}
                  <div
                    className="font-(family-name:--font-geist-mono)"
                    style={{
                      position: "absolute",
                      left: W / 2,
                      top: 128,
                      transform: `translateX(-50%) translateY(${on(3) ? 0 : 10}px)`,
                      opacity: on(3) ? 1 : 0,
                      transition: `all 600ms ${ease} 900ms`,
                      ...pill("#fff", "#052E10"),
                      fontSize: 16 * k,
                      boxShadow: "0 8px 20px -8px #052E1066",
                    }}
                  >
                    {marginCount}px margin · gutter
                  </div>

                  {/* ---------- SECTION GAPS ---------- */}
                  {GAPS.map((y, i) => (
                    <div key={y}>
                      <div
                        style={{
                          position: "absolute",
                          left: 20,
                          top: y,
                          width: W - 40,
                          height: GAP,
                          background: `${ORANGE}55`,
                          borderTop: `1px solid ${ORANGE}`,
                          borderBottom: `1px solid ${ORANGE}`,
                          transformOrigin: "left",
                          transform: on(4) ? "scaleX(1)" : "scaleX(0)",
                          transition: `transform 700ms ${ease} ${i * 160}ms`,
                        }}
                      />
                      <div
                        className="font-(family-name:--font-geist-mono)"
                        style={{
                          position: "absolute",
                          left: W - 20 - 8,
                          top: y + GAP / 2,
                          transform: `translate(-100%,-50%) scale(${on(4) ? 1 : 0.6})`,
                          opacity: on(4) ? 1 : 0,
                          transition: `all 450ms ${ease} ${400 + i * 160}ms`,
                          ...pill(ORANGE, "#fff"),
                          fontSize: 12 * k,
                          padding: "1px 8px",
                        }}
                      >
                        {gapCount}px
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}