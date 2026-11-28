import Image from "next/image";
import Link from "next/link";
import { Inter, Yeseva_One, Instrument_Serif, Geist_Mono } from "next/font/google";
import type { ProjectDesignProps } from "./types";
import MeasurementSection from "./MeasurementSection";
import VideoPlayer from "./VideoSection";

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* ------------------------------------------------------------------ */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const yeseva = Yeseva_One({ subsets: ["latin"], weight: "400", variable: "--font-yeseva" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
});
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

/* ------------------------------------------------------------------ */
/* IMAGE SLOTS                                                         */
/* ------------------------------------------------------------------ */
const IMAGES = {
  heroBg: "/images/NatureBG.png", // 1920x840
  heroPhones: "/images/herophones.png", // ~900x800 PNG transparent
  solutionBanner: "/images/solution.png", // 1726x380
  motivation: "/images/motivation.png", // 400x260
  persona: "/images/persona.png", // 160x160
  screenCount: "/images/screenCount.svg", // 1916x1078
  designer: "/images/designer.png", // 420x525
};

function Slot({
  src,
  label,
  alt,
  className = "",
  priority = false,
  fit = "cover",
}: {
  src: string | null;
  label: string;
  alt: string;
  className?: string;
  priority?: boolean;
  fit?: "cover" | "contain";
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 60vw"
          className={fit === "cover" ? "object-cover" : "object-contain"}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center border-2 border-dashed border-[#16A34A]/50 bg-[#16A34A]/5 p-4 text-center">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#16A34A]">
            Image: {label}
          </span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */
function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-1 w-4 rounded-full ${light ? "bg-white" : "bg-[#16A34A]"}`} />
      <span
        className={`text-sm font-semibold uppercase ${light ? "text-[#F0FDF4]" : "text-[#16A34A]"}`}
      >
        {children}
      </span>
    </div>
  );
}

function H2({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <h2
      className={`font-(family-name:--font-yeseva) text-4xl leading-[1.15] sm:text-5xl ${
        light ? "text-white" : "text-[#0F172A]"
      }`}
    >
      {children}
    </h2>
  );
}

const wrap = "mx-auto w-full max-w-[1728px] px-5 sm:px-10 lg:px-24";

/* ------------------------------------------------------------------ */
/* Static content                                                      */
/* ------------------------------------------------------------------ */
const heroMeta = [
  { label: "Discipline", value: "Mobile Product Design, AI Strategy" },
  { label: "Timeline", value: "Winter 2026 (12 Weeks)" },
  { label: "Platform", value: "iOS & Android (Universal SDK)" },
];

const overviewMeta = [
  { label: "Role", value: "Lead UX / UI Designer" },
  { label: "Team", value: "1 Product Manager, 2 iOS Engineers, 1 AI Research Scientist" },
  { label: "Duration", value: "12 Weeks (Q1 2026)" },
  { label: "Tools", value: "Figma, FigJam, Pen & Paper, agricultural databases" },
  { label: "Platform", value: "iOS, Android, Mobile Web" },
];

const challenges = [
  "Blind spots in chemical soil content (NPK)",
  "Slow recognition of leaf diseases until entire crops are affected",
  "Over-watering and over-fertilizing resulting in wasted margins",
];

const needs = [
  {
    t: "Farmers don't want spreadsheets:",
    d: "They want a synthesis. Showing thousands of datapoints creates decision-fatigue. Farmers need one absolute clear action.",
  },
  {
    t: "Connectivity is variable:",
    d: "Internet drops off in the deep fields. The disease scanner and basic recommendations must function robustly on offline or low-connection loops.",
  },
  {
    t: "Trust is the default barrier:",
    d: "AI advice is viewed with skepticism. Highlighting the data sources, scientific research benchmarks, and supporting metrics is key to conversion.",
  },
];

const landscape = [
  {
    t: "Traditional Field IoT Apps",
    s: "Rich soil telemetry, highly precise telemetry arrays.",
    g: "Extremely high setup cost; hardware heavy; terrible user experience that requires agronomist degree.",
  },
  {
    t: "Standard Weather Applets",
    s: "Accurate global weather feeds, easy interface.",
    g: "No soil parameters; completely disconnected from actual planting, soil conditions, and disease prevention tasks.",
  },
];

/* ---- 03 · Persona + journey ---- */
const personaChips = ["Age 45", "15 acres", "Organic grower"];
const personaGoals = [
  "Maximize organic yield from 15 acres",
  "Decrease expensive fertilizer inputs",
  "Transition to climate-intelligent crop rotations",
];
const personaPains = [
  "Unpredictable rain shifts rotting seed roots",
  "Slow reaction to leaf diseases causing yield loss",
  "Difficulty reading soil quality on the go",
];

// score: 1 (low) → 5 (high). Used only to draw the emotion curve.
const journey = [
  {
    stage: "Awareness",
    score: 2.6,
    actions: "Hears about NatureVerse from another farmer",
    emotions: "Curious, skeptical",
    pain: "Doesn't trust AI claims",
    opp: "Zero-friction onboarding — no sign-up needed",
  },
  {
    stage: "First Prediction",
    score: 4.2,
    actions: "Enters soil data, gets crop recommendation instantly",
    emotions: "Surprised, impressed",
    pain: "Unsure if data is accurate",
    opp: "Show confidence % + scientific references clearly",
  },
  {
    stage: "Disease Scan",
    score: 1.9,
    actions: "Photographs a diseased leaf, uploads to Disease AI",
    emotions: "Anxious, hopeful",
    pain: "Poor connectivity in field",
    opp: "Offline scan + cached treatment plans",
  },
  {
    stage: "Long-term Use",
    score: 4.7,
    actions: "Checks app weekly, follows care calendar",
    emotions: "Confident, reliant",
    pain: "Needs reminders and scheduling",
    opp: "Push notifications + plant care timeline",
  },
];

// smooth curve through points, in a 100 x 40 viewBox
const curvePts: [number, number][] = journey.map((j, i) => [
  12.5 + i * 25,
  6 + ((5 - j.score) / 4) * 28,
]);
const curvePath = curvePts.reduce((d, [x, y], i) => {
  if (i === 0) return `M ${x} ${y}`;
  const [px, py] = curvePts[i - 1];
  const cx = (px + x) / 2;
  return `${d} C ${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
}, "");

/* ---- 04 · Information architecture ---- */
type IaItem = { n: string; tag?: "open" | "offline" };
const iaTabs = [
  { icon: "🏠", name: "Home", items: ["Weather widget", "Quick tools grid", "Latest prediction", "Farm tips feed"] },
  { icon: "🤖", name: "AI Tools", items: ["Crop Recommendation", "Disease AI Scanner", "Weather Intel", "Market Prices"] },
  { icon: "👥", name: "Community", items: ["Feed / Posts", "Expert Replies", "Regional Groups"] },
  { icon: "📋", name: "History", items: ["Saved Predictions", "PDF Reports", "Care Plans"] },
  { icon: "👤", name: "Profile", items: ["My Farm Settings", "Crop Calendar", "Knowledge Hub"] },
];

const iaPrinciples = [
  {
    t: "Zero-Friction First",
    d: "Every core tool works before sign-up. Value must be felt in under 60 seconds of opening the app.",
  },
  {
    t: "Data with Context",
    d: "Never show raw data without a plain-language interpretation. Every percentage is paired with a recommendation.",
  },
  {
    t: "Offline-Ready Core",
    d: "All AI results are cached. Care plans and disease treatments are accessible without a connection.",
  },
  {
    t: "Farmer-First Language",
    d: "All copy is written at a Grade 6 reading level, with no jargon left unexplained.",
  },
];

/* ---- 05 · Design process ---- */
const phases = [
  {
    start: 1,
    end: 3,
    label: "Weeks 1–3",
    t: "Discover",
    d: "Field interviews, survey, competitor audit, and soil-science primers with our AI researcher.",
    out: ["Research synthesis", "Competitor audit"],
  },
  {
    start: 4,
    end: 5,
    label: "Weeks 4–5",
    t: "Define",
    d: "Persona, journey map, “one clear action” principle, and a flat 5-tab information architecture.",
    out: ["Persona", "Journey map", "Sitemap"],
  },
  {
    start: 6,
    end: 9,
    label: "Weeks 6–9",
    t: "Design",
    d: "Paper sketches → mid-fi flows → design system tokens → 70+ hi-fi screens.",
    out: ["Design system", "70+ screens"],
  },
  {
    start: 10,
    end: 12,
    label: "Weeks 10–12",
    t: "Review & hand-off",
    d: "Clickable prototype walkthroughs, design-system documentation, and hand-off alongside the separately-run crop-prediction model.",
    out: ["Prototype", "Hand-off docs"],
  },
];

const processRules = [
  {
    t: "One clear action",
    d: "Every screen ends in a single, verb-led next step — “Water 12 L today”, not a chart.",
  },
  {
    t: "Show the source",
    d: "Recommendations carry a confidence score and the data behind them, building trust in AI.",
  },
  {
    t: "Built for the field",
    d: "Large tap targets, high-contrast type for bright sun, and offline-first scanning.",
  },
];

/* ---- 06 · Visual design system ---- */
const palette = [
  { name: "Active Green", hex: "#16A34A" },
  { name: "Deep Forest", hex: "#052E10" },
  { name: "Light gray-green", hex: "#F0F2ED" },
  { name: "Mint Green", hex: "#A7F3D0" },
];

/* ---- 09 · Results & impact (honest: UI design only, model run separately) ---- */
const deliverables = [
  { v: "70+", l: "High-fidelity screens", n: "Across onboarding, AI tools, community, history & profile" },
  { v: "5", l: "Core tabs", n: "Flat IA designed for 3 taps or fewer to any core task" },
  { v: "1", l: "Design system", n: "Colour, type & component tokens in Figma" },
  { v: "1", l: "Crop-prediction model", n: "Trained and run separately from the UI" },
];

/**
 * Fill these in with REAL numbers from your model evaluation.
 * The block only renders when the array has items.
 * Example: { v: "9X%", l: "Accuracy", n: "Held-out test set, 22 crop classes" }
 */
const MODEL_METRICS: { v: string; l: string; n: string }[] = [];

const doneNotDone = {
  done: [
    "End-to-end UX research, IA, journey mapping and persona",
    "Complete high-fidelity UI and design system in Figma",
    "Crop-prediction model built and evaluated as a standalone service",
    "Design rules defined for confidence, sources and offline states",
  ],
  next: [
    "Connect the model to the UI and build the mobile app",
    "Disease scanner model and offline caching",
    "Usability tests with real growers on the working app",
  ],
};

const targets = [
  { v: "≥ 90%", l: "Task success on first scan", n: "Usability target" },
  { v: "< 60s", l: "Time to first recommendation", n: "No account required" },
  { v: "↓ Water", l: "Reported water usage", n: "Measured in pilot" },
];

const reflections = [
  {
    t: "Design for the worst signal",
    d: "Offline-first was not an edge case; it was the main case. It shaped architecture as much as UI.",
  },
  {
    t: "Trust is a feature",
    d: "Explaining why the AI recommends something mattered more than the accuracy number itself.",
  },
  {
    t: "Test where it's used",
    d: "Sun glare and gloves exposed issues no studio session ever would.",
  },
  {
    t: "Next steps",
    d: "Co-op shared dashboards, Bengali & Spanish localization, and IoT sensor pairing for power users.",
  },
];

const skills = ["User Research", "Interaction Design", "Design Systems", "Prototyping", "UI/UX", "Usability Testing"];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function NatureVersePage({ project }: ProjectDesignProps) {
  return (
    <article
      id="top"
      className={`${inter.variable} ${yeseva.variable} ${instrument.variable} ${mono.variable} overflow-hidden bg-[#F2ECE3] font-(family-name:--font-inter)`}
    >
      {/* ============================ HERO ============================ */}
      <section className="relative overflow-hidden bg-[#052E10]">
        <Image
          src={IMAGES.heroBg}
          alt="NatureVerse background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#16A34A]/25 blur-[100px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-[#F2ECE3]" />

        <div className={`${wrap} relative grid items-center gap-12 pb-40 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-16`}>
          <div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-[#A7F3D0]"
            >
              <span aria-hidden="true">←</span> All projects
            </Link>

            <div className="mt-12">
              <Eyebrow>UX Case Study · Smart Farming</Eyebrow>
            </div>

            <h1 className="mt-6 font-(family-name:--font-yeseva) text-6xl leading-[1.1] text-white sm:text-7xl lg:text-[80px] lg:leading-22">
              {project.title}
            </h1>

            <p className="mt-6 max-w-xl font-[Josefin_Sans,sans-serif] text-2xl italic leading-snug text-[#A7F3D0] sm:text-[32px] sm:leading-10.25">
              Your AI Companion for Precision Agriculture &amp; Smart Farming
            </p>

            <p className="mt-6 max-w-xl text-lg leading-8 text-white/80">
              Bridging modern field-level climate intelligence with clean mobile experiences to
              empower independent farmers, crop scientists, and aquaculture experts worldwide.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#15803D]"
                >
                  GitHub ↗
                </a>
              )}
              {project.figma && (
                <a
                  href={project.figma}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#A7F3D0] hover:text-[#A7F3D0]"
                >
                  View in Figma ↗
                </a>
              )}
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-6 border-t border-white/15 pt-8">
              {heroMeta.map((m) => (
                <div key={m.label}>
                  <dt className="font-(family-name:--font-geist-mono) text-xs font-semibold uppercase text-[#A7F3D0]">
                    {m.label}
                  </dt>
                  <dd className="mt-1 text-base text-white">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Slot
            src={IMAGES.heroPhones}
            label="Hero phones mockup (PNG, transparent)"
            alt={`${project.title} app screens`}
            className="aspect-square w-full rounded-3xl"
            fit="contain"
          />
        </div>
      </section>

      {/* ========================= 01 OVERVIEW ========================= */}
      <section className="py-20">
        <div className={wrap}>
          <div className="max-w-5xl space-y-4">
            <Eyebrow>01 · Project overview</Eyebrow>
            <H2>Empowering the Next Generation of Cultivators</H2>
            <p className="text-xl leading-9 text-[#4B5563] sm:text-2xl">
              How can we turn fragmented agricultural data, unpredictable weather anomalies, and
              complex soil biology chemistry into reliable, field-level micro-actions?
            </p>
          </div>

          <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_417px]">
            <div className="space-y-6 text-xl leading-9 text-[#4B5563]">
              <p>
                Independent farming relies on massive variables—local soil structures, sudden
                weather volatility, and unexpected crop infections. While corporate enterprise farms
                use complex IoT arrays and expensive field agronomists, small-to-medium independent
                cultivators are left relying on intuition or broad-stroke national data forecasts.
              </p>
              <p>
                {project.title} was engineered to democratize precision agriculture. By combining
                localized satellite data, on-field smartphone diagnostics, and advanced machine
                learning models, the app guides cultivators through crop selection, disease
                prevention, and resource conservation in a beautiful, friction-free mobile workflow.
              </p>
              {project.overview && <p className="text-base text-[#4B5563]/80">{project.overview}</p>}
            </div>

            <dl className="space-y-4 rounded-2xl border border-slate-200 bg-[#F0F2ED] p-8">
              {[{ label: "Client", value: project.info?.client }, ...overviewMeta]
                .filter((m) => m.value)
                .map((m) => (
                  <div key={m.label}>
                    <dt className="text-xs font-bold uppercase text-[#4B5563]">{m.label}</dt>
                    <dd className="mt-1 text-base font-semibold text-[#0F172A]">{m.value}</dd>
                  </div>
                ))}
            </dl>
          </div>

          <div className="mt-14 flex flex-col items-center gap-10 rounded-3xl bg-[#052E10] p-8 sm:p-10 lg:flex-row">
            <div className="flex-1 space-y-4">
              <h3 className="font-(family-name:--font-yeseva) text-3xl text-white sm:text-4xl">
                The Motivation: Restoring Harmony to Farming
              </h3>
              <p className="text-xl leading-9 text-white/80 sm:text-2xl sm:leading-9.5">
                With soil quality declining globally due to overuse of fertilizers and climate
                volatility throwing traditional planting cycles into disarray, farmers need
                real-time soil analysis more than ever. Our goal was to create an interface that
                behaves less like a complicated scientific analyzer, and more like a trustworthy,
                quiet advisor standing right beside you in the mud.
              </p>
            </div>
            <Slot
              src={IMAGES.motivation}
              label="Motivation photo (400×260)"
              alt="Farmland"
              className="aspect-400/260 w-full max-w-100 rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* ================== CHALLENGE + SOLUTION ================== */}
      <section className="bg-[#F0F2ED] py-20">
        <div className={`${wrap} space-y-16`}>
          <div className="max-w-3xl space-y-6">
            <div className="space-y-4">
              <Eyebrow>The challenge</Eyebrow>
              <H2>Intuition vs. Volatility</H2>
            </div>
            <p className="text-base leading-7 text-[#4B5563]">
              Historically, farming decisions have been passed down through generations. However,
              micro-climate shifts now render traditional family wisdom incomplete. Cultivators are
              faced with:
            </p>
            <ul className="space-y-4">
              {(project.problem?.length ? project.problem : challenges).map((c: string, i: number) => (
                <li key={`${c}-${i}`} className="flex items-center gap-3 text-base text-[#0F172A]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#EA580C]" />
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <Eyebrow>The solution</Eyebrow>
              <H2>Predict first, Sign up later</H2>
            </div>
            <p className="max-w-5xl text-xl leading-9 text-[#4B5563] sm:text-2xl sm:leading-10.25">
              We designed a &ldquo;Zero-Friction Utility&rdquo; model. Farmers scan or input basic
              soil indicators immediately without signing up. The app processes this data against
              region-specific climate matrices to provide immediate, actionable crop and care
              guides. An intuitive, organic layout presents data clearly, avoiding academic jargon
              in favor of direct actionable checklists.
            </p>
            {project.solution?.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {project.solution.map((s: string, i: number) => (
                  <div
                    key={`${s}-${i}`}
                    className="rounded-2xl border border-slate-200 bg-white p-6 text-[#4B5563]"
                  >
                    <span className="font-(family-name:--font-yeseva) text-2xl text-[#16A34A]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-3 leading-7">{s}</p>
                  </div>
                ))}
              </div>
            ) : null}
            <Slot
              src={IMAGES.solutionBanner}
              label="Solution banner (1726×380)"
              alt="Predict first flow"
              className="h-48 w-full rounded-3xl sm:h-72 lg:h-95"
            />
          </div>
        </div>
      </section>

      {/* ======================= 02 RESEARCH ======================= */}
      <section className="py-20">
        <div className={`${wrap} space-y-12`}>
          <div className="max-w-4xl space-y-4">
            <Eyebrow>02 · User research</Eyebrow>
            <H2>Listening to the Land and the People Who Till It</H2>
            <p className="text-lg leading-8 text-[#4B5563]">
              To design the product, we spent time observing workflows of small-scale family
              farmers, soil biologists, and hydroponic greenhouse operators.
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="font-(family-name:--font-instrument) text-3xl text-[#0F172A]">
              Key Hypotheses &amp; observed Needs
            </h3>
            <div className="grid gap-6 md:grid-cols-3">
              {needs.map((n) => (
                <div key={n.t} className="border-l-4 border-[#16A34A] pl-5">
                  <p className="font-bold text-[#0F172A]">{n.t}</p>
                  <p className="mt-2 leading-7 text-[#4B5563]">{n.d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="font-(family-name:--font-instrument) text-3xl text-[#0F172A]">
              Industry Landscape Analysis
            </h3>
            <div className="grid gap-6 md:grid-cols-2">
              {landscape.map((l) => (
                <div key={l.t} className="space-y-3 rounded-xl bg-[#F0F2ED] p-6">
                  <p className="font-bold text-[#0F172A]">{l.t}</p>
                  <p className="text-sm text-[#4B5563]">
                    <span className="font-semibold">Strengths:</span> {l.s}
                  </p>
                  <p className="text-sm text-[#4B5563]">
                    <span className="font-semibold">Gaps:</span> {l.g}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= 03 PERSONA + JOURNEY ================= */}
      <section className="bg-[#F0F2ED] py-24">
        <div className={`${wrap} space-y-16`}>
          <div className="max-w-4xl space-y-4">
            <Eyebrow>03 · Persona &amp; journey</Eyebrow>
            <H2>Meet Marcus: The Adaptive Organic Farmer</H2>
          </div>

          {/* persona profile */}
          <div className="grid overflow-hidden rounded-4xl bg-white shadow-[0_20px_60px_-30px_rgba(5,46,16,0.35)] lg:grid-cols-[340px_1fr]">
            <div className="relative flex flex-col items-center gap-4 bg-[#052E10] p-10 text-center">
              <div className="pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full bg-[#16A34A]/30 blur-[70px]" />
              <Slot
                src={IMAGES.persona}
                label="Persona 160×160"
                alt="Marcus, 45"
                className="relative h-40 w-40 rounded-full ring-4 ring-[#A7F3D0]/40"
              />
              <div className="relative">
                <p className="font-(family-name:--font-yeseva) text-3xl text-white">Marcus</p>
                <p className="mt-1 text-sm font-semibold text-[#A7F3D0]">Second-Gen Family Farmer</p>
              </div>
              <div className="relative flex flex-wrap justify-center gap-2 pt-2">
                {personaChips.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-white/20 px-3 py-1 font-(family-name:--font-geist-mono) text-[11px] uppercase text-white/80"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-10 p-8 sm:p-12 md:grid-cols-2">
              <div>
                <p className="font-(family-name:--font-geist-mono) text-xs font-bold uppercase text-[#16A34A]">
                  Goals &amp; motivations
                </p>
                <ul className="mt-5 space-y-4">
                  {personaGoals.map((g) => (
                    <li key={g} className="flex gap-3 text-base leading-7 text-[#0F172A]">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#16A34A]/15 text-[11px] text-[#16A34A]">
                        ✓
                      </span>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-(family-name:--font-geist-mono) text-xs font-bold uppercase text-[#EA580C]">
                  Core pain points
                </p>
                <ul className="mt-5 space-y-4">
                  {personaPains.map((g) => (
                    <li key={g} className="flex gap-3 text-base leading-7 text-[#0F172A]">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EA580C]/15 text-[11px] text-[#EA580C]">
                        !
                      </span>
                      {g}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* pull quote */}
          <blockquote className="relative mx-auto max-w-4xl text-center">
            <span
              aria-hidden="true"
              className="absolute -top-10 left-1/2 -translate-x-1/2 font-(family-name:--font-yeseva) text-8xl leading-none text-[#16A34A]/30"
            >
              &ldquo;
            </span>
            <p className="font-(family-name:--font-instrument) text-3xl italic leading-[1.3] text-[#052E10] sm:text-[40px]">
              If I lose a single harvest due to late blight, my entire year&rsquo;s margin drops to
              zero. I don&rsquo;t need general predictions; I need field-level certainty.
            </p>
            <footer className="mt-5 font-(family-name:--font-geist-mono) text-xs uppercase text-[#4B5563]">
              — Marcus, persona
            </footer>
          </blockquote>

          {/* journey map */}
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h3 className="font-(family-name:--font-instrument) text-4xl text-[#0F172A]">
                User Journey Map
              </h3>
              <p className="max-w-md text-sm leading-6 text-[#4B5563]">
                Confidence dips twice: at first contact and when the signal drops in the field.
                Each dip became a design response.
              </p>
            </div>

            {/* emotion curve (desktop) */}
            <div className="relative hidden h-44 rounded-3xl border border-slate-200 bg-white lg:block">
              <svg
                viewBox="0 0 100 40"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <line
                  x1="0"
                  y1="20"
                  x2="100"
                  y2="20"
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
                <path d={`${curvePath} L 87.5 40 L 12.5 40 Z`} fill="#16A34A" opacity="0.07" />
                <path
                  d={curvePath}
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <span className="absolute left-5 top-3 font-(family-name:--font-geist-mono) text-[10px] uppercase text-[#64748B]">
                Confident
              </span>
              <span className="absolute bottom-3 left-5 font-(family-name:--font-geist-mono) text-[10px] uppercase text-[#64748B]">
                Anxious
              </span>
              {journey.map((j, i) => (
                <div
                  key={j.stage}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${curvePts[i][0]}%`, top: `${(curvePts[i][1] / 40) * 100}%` }}
                >
                  <span className="block h-4 w-4 rounded-full border-[3px] border-white bg-[#16A34A] shadow-md" />
                  <span className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#052E10] px-3 py-1 text-[11px] font-semibold text-white">
                    {j.emotions}
                  </span>
                </div>
              ))}
            </div>

            {/* stage cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {journey.map((j, i) => (
                <div
                  key={j.stage}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="flex items-center gap-3 bg-[#052E10] px-5 py-4">
                    <span className="font-(family-name:--font-geist-mono) text-xs text-[#A7F3D0]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-semibold text-white">{j.stage}</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5 text-sm leading-6">
                    <div>
                      <p className="font-(family-name:--font-geist-mono) text-[10px] font-bold uppercase text-[#64748B]">
                        Does
                      </p>
                      <p className="mt-1 text-[#374151]">{j.actions}</p>
                    </div>
                    <div className="lg:hidden">
                      <p className="font-(family-name:--font-geist-mono) text-[10px] font-bold uppercase text-[#64748B]">
                        Feels
                      </p>
                      <p className="mt-1 text-[#374151]">{j.emotions}</p>
                    </div>
                    <div>
                      <p className="font-(family-name:--font-geist-mono) text-[10px] font-bold uppercase text-[#EA580C]">
                        Struggles with
                      </p>
                      <p className="mt-1 text-[#374151]">{j.pain}</p>
                    </div>
                    <div className="mt-auto rounded-xl bg-[#16A34A]/10 p-4">
                      <p className="font-(family-name:--font-geist-mono) text-[10px] font-bold uppercase text-[#16A34A]">
                        Design response
                      </p>
                      <p className="mt-1 font-medium text-[#052E10]">{j.opp}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============== 04 INFORMATION ARCHITECTURE ============== */}
      <section className="relative overflow-hidden bg-[#052E10] py-24">
        <div className="pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-[#16A34A]/20 blur-[120px]" />
        <div className={`${wrap} relative space-y-16`}>
          <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-4">
              <Eyebrow light>04 · Information architecture</Eyebrow>
              <H2 light>Structuring the Intelligence</H2>
            </div>
            <p className="text-lg leading-8 text-white/75">
              Before wireframing, we mapped every screen, flow, and decision state so farmers could
              finish core tasks in <span className="font-semibold text-[#A7F3D0]">3 taps or fewer</span>.
              Complexity lives in the model; the interface stays calm.
            </p>
          </div>

                    {/* sitemap tree */}
          <div className="flex flex-col items-center">
            <div className="rounded-xl bg-[#052E10] px-8 py-4 text-base font-bold text-white">
              {project.title} App
            </div>
            <div className="h-8 w-0.5 bg-[#16A34A]" />
            <div className="relative w-full">
              {/* horizontal bracket (desktop) */}
              <div className="pointer-events-none absolute left-[10%] right-[10%] top-0 hidden h-0.5 bg-[#16A34A] lg:block" />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
                {iaTabs.map((tab) => (
                  <div key={tab.name} className="relative flex flex-col gap-3 lg:pt-6">
                    <span className="pointer-events-none absolute left-1/2 top-0 hidden h-6 w-0.5 -translate-x-1/2 bg-[#16A34A] lg:block" />
                    <div className="rounded-[10px] bg-[#16A34A] px-6 py-3.5 text-center text-sm font-bold text-white">
                      <span aria-hidden="true" className="mr-1">{tab.icon}</span>
                      {tab.name}
                    </div>
                    <ul className="space-y-2">
                      {tab.items.map((it) => (
                        <li
                          key={it}
                          className="rounded-lg border border-slate-200 bg-[#F0F2ED] px-4 py-2.5 text-[13px] text-[#374151]"
                        >
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* principles */}
          <div className="space-y-6">
            <h3 className="font-(family-name:--font-instrument) text-4xl text-white">
              Design Principles
            </h3>
            <div className="grid divide-white/10 border-y border-white/10 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
              {iaPrinciples.map((p, i) => (
                <div
                  key={p.t}
                  className="space-y-3 border-b border-white/10 p-6 last:border-b-0 sm:border-b-0 lg:p-8"
                >
                  <span className="font-(family-name:--font-instrument) text-6xl italic leading-none text-[#16A34A]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-lg font-bold text-white">{p.t}</p>
                  <p className="text-[15px] leading-6 text-white/70">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================== 05 DESIGN PROCESS ================== */}
      <section className="py-24">
        <div className={`${wrap} space-y-16`}>
          <div className="max-w-4xl space-y-4">
            <Eyebrow>05 · Design process</Eyebrow>
            <H2>From muddy notebooks to a 70-screen system</H2>
            <p className="text-xl leading-8 text-[#4B5563] sm:text-[22px] sm:leading-8.25">
              Twelve weeks, four phases, and one rule: every screen earns its place by serving a
              single clear action.
            </p>
          </div>

          {/* week ruler + phase bars (desktop) */}
          <div className="hidden space-y-3 lg:block">
            <div className="grid grid-cols-12 gap-1">
              {Array.from({ length: 12 }, (_, i) => (
                <div
                  key={i}
                  className="border-l border-[#0F172A]/15 pl-2 font-(family-name:--font-geist-mono) text-[11px] text-[#64748B]"
                >
                  W{i + 1}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-12 gap-1">
              {phases.map((p, i) => (
                <div
                  key={p.t}
                  style={{ gridColumn: `${p.start} / ${p.end + 1}` }}
                  className={`flex items-center justify-between rounded-full px-5 py-3 text-sm font-semibold ${
                    i % 2 === 0 ? "bg-[#052E10] text-white" : "bg-[#16A34A] text-white"
                  }`}
                >
                  <span>{p.t}</span>
                  <span className="font-(family-name:--font-geist-mono) text-[11px] opacity-70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* phase cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {phases.map((p, i) => (
              <div
                key={p.t}
                className="group flex flex-col rounded-3xl border border-[#0F172A]/10 bg-white p-7 transition hover:-translate-y-1 hover:shadow-[0_20px_40px_-24px_rgba(5,46,16,0.45)]"
              >
                <span className="font-(family-name:--font-instrument) text-6xl italic leading-none text-[#16A34A]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-5 font-(family-name:--font-geist-mono) text-[11px] font-semibold uppercase text-[#64748B]">
                  {p.label}
                </p>
                <h3 className="mt-2 font-(family-name:--font-yeseva) text-2xl text-[#0F172A]">{p.t}</h3>
                <p className="mt-3 flex-1 text-[15px] leading-6 text-[#4B5563]">{p.d}</p>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#0F172A]/10 pt-4">
                  {p.out.map((o) => (
                    <span
                      key={o}
                      className="rounded-full bg-[#F0F2ED] px-3 py-1 text-[12px] font-semibold text-[#052E10]"
                    >
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* guiding rules */}
          <div className="grid overflow-hidden rounded-3xl bg-[#F0F2ED] md:grid-cols-3 md:divide-x md:divide-[#0F172A]/10">
            {processRules.map((r, i) => (
              <div key={r.t} className="p-8 sm:p-10">
                <p className="font-(family-name:--font-geist-mono) text-[11px] font-semibold uppercase text-[#16A34A]">
                  Rule {String(i + 1).padStart(2, "0")}
                </p>
                <p className="mt-3 font-(family-name:--font-yeseva) text-2xl text-[#0F172A]">{r.t}</p>
                <p className="mt-3 text-[15px] leading-6 text-[#4B5563]">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================ 06 VISUAL DESIGN SYSTEM ================ */}
      <section className="bg-[#052E10] py-20">
        <div className={`${wrap} space-y-12`}>
          <div className="max-w-3xl space-y-4">
            <Eyebrow light>06 · Visual design system</Eyebrow>
            <H2 light>Trained on Earth, Built for Clarity</H2>
            <p className="text-lg leading-8 text-white/80">
              Our design system is directly inspired by organic agricultural tones, high-readability
              data cells, and clean, high-contrast typography.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-white">Color Palette</h3>
            <div className="flex flex-wrap gap-4">
              {palette.map((c) => (
                <div key={c.hex} className="w-32 space-y-2">
                  <div
                    className="h-16 rounded-lg border border-white/20"
                    style={{ background: c.hex }}
                  />
                  <p className="text-xs font-bold text-white">{c.name}</p>
                  <p className="font-(family-name:--font-geist-mono) text-[11px] text-white/60">
                    {c.hex}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-white">Typography Scale</h3>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { n: "Yeseva One", c: "font-(family-name:--font-yeseva)", u: "Section headings & hero title" },
                { n: "Instrument Serif", c: "font-(family-name:--font-instrument) italic", u: "Sub-headings & quotes" },
                { n: "Inter", c: "font-(family-name:--font-inter) font-black", u: "Interface, body & data cells" },
              ].map((f) => (
                <div key={f.n} className="rounded-2xl border border-white/10 p-6">
                  <p className={`text-4xl text-white ${f.c}`}>{f.n}</p>
                  <p className="mt-2 text-xs text-[#F0FDF4]">{f.u}</p>
                </div>
              ))}
            </div>
          </div>

          {project.technologies?.length ? (
            <div className="flex flex-wrap gap-3 pt-4">
              {project.technologies.map((t: string, i: number) => (
                <span
                  key={`${t}-${i}`}
                  className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80"
                >
                  {t}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ============== 07 MOBILE SCREEN MEASUREMENT (animated) ============== */}
      <MeasurementSection title={project.title} />

      <section className="py-20">
        <div className={`${wrap} space-y-10`}>
          <div className="max-w-3xl space-y-4">
            <Eyebrow>08 · App walkthrough</Eyebrow>
            <H2>See {project.title} in motion</H2>
            <p className="text-lg leading-8 text-[#4B5563] sm:text-xl sm:leading-9">
              A walkthrough of the core flows: first prediction, the disease scanner, and the
              care calendar.
            </p>
          </div>

          <div className="mx-auto max-w-5xl">
            <VideoPlayer
              youtubeId="lNzKny6UXJk"
              poster="/images/video-poster.jpg"
              aspect="16 / 9"
              title="NatureVerse app walkthrough"
            />
          </div>
        </div>
      </section>

      {/* ================== 08 SCREEN COUNT ================== */}
      <section className="bg-[#052E10]">
        <div className={`${wrap} pb-10 pt-20`}>
          <div className="max-w-3xl space-y-4">
            <Eyebrow light>09 · Mobile screen count</Eyebrow>
            <H2 light>70+ High-fidelity screens</H2>
            <p className="text-xl leading-9 text-white/80">
              {project.title} features over 70 modern, high-fidelity interfaces designed to attract
              new users with confidence.
            </p>
          </div>
        </div>
        <Slot
          src={IMAGES.screenCount}
          label="Screen count demo (1916×1078, full width)"
          alt="Overview of 70+ app screens"
          className="aspect-1916/1078 max-h-269.5 w-full"
        />
      </section>

      {/* ================== 09 RESULTS & IMPACT ================== */}
      <section className="py-20">
        <div className={`${wrap} space-y-14`}>
          <div className="max-w-4xl space-y-4">
            <Eyebrow>10 · Results &amp; impact</Eyebrow>
            <H2>A designed system, with the intelligence already running</H2>
            <p className="text-xl leading-8 text-[#4B5563] sm:text-[22px] sm:leading-8.25">
              This project delivered the complete product design. The crop-prediction model was
              built and run separately, and the full app build is the next phase.
            </p>
          </div>

          {/* deliverables */}
          <div className="grid gap-px overflow-hidden rounded-3xl bg-[#0F172A]/10 sm:grid-cols-2 lg:grid-cols-4">
            {deliverables.map((d) => (
              <div key={d.l} className="flex flex-col gap-2 bg-[#F2ECE3] p-8">
                <span className="font-(family-name:--font-yeseva) text-5xl leading-none text-[#052E10] sm:text-[56px]">
                  {d.v}
                </span>
                <p className="pt-2 text-base font-semibold text-[#0F172A]">{d.l}</p>
                <p className="text-sm leading-5.25 text-[#4B5563]">{d.n}</p>
              </div>
            ))}
          </div>

          {/* optional real model metrics */}
          {MODEL_METRICS.length > 0 && (
            <div className="space-y-5">
              <h3 className="font-(family-name:--font-instrument) text-3xl text-[#0F172A] sm:text-[32px]">
                Crop-prediction model performance
              </h3>
              <div className="grid gap-px overflow-hidden rounded-3xl bg-[#0F172A]/10 sm:grid-cols-2 lg:grid-cols-4">
                {MODEL_METRICS.map((m) => (
                  <div key={m.l} className="flex flex-col gap-2 bg-white p-8">
                    <span className="font-(family-name:--font-yeseva) text-5xl leading-none text-[#16A34A]">
                      {m.v}
                    </span>
                    <p className="pt-2 text-base font-semibold text-[#0F172A]">{m.l}</p>
                    <p className="text-sm leading-5.25 text-[#4B5563]">{m.n}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* done vs next */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-[#052E10] p-8 sm:p-10">
              <p className="font-(family-name:--font-geist-mono) text-xs font-semibold uppercase text-[#A7F3D0]">
                Delivered
              </p>
              <ul className="mt-6 space-y-4">
                {doneNotDone.done.map((t) => (
                  <li key={t} className="flex gap-3 text-base leading-7 text-white/90">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#16A34A]" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-[#0F172A]/10 bg-white/60 p-8 sm:p-10">
              <p className="font-(family-name:--font-geist-mono) text-xs font-semibold uppercase text-[#EA580C]">
                Up next
              </p>
              <ul className="mt-6 space-y-4">
                {doneNotDone.next.map((t) => (
                  <li key={t} className="flex gap-3 text-base leading-7 text-[#0F172A]">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#EA580C]" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* success targets */}
          <div className="space-y-5">
            <h3 className="font-(family-name:--font-instrument) text-3xl text-[#0F172A] sm:text-[32px]">
              How success will be measured
            </h3>
            <p className="max-w-3xl text-base leading-7 text-[#4B5563]">
              These are targets for the first working build, not results, and each maps back to a
              pain point from the research.
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {targets.map((t) => (
                <div key={t.l} className="border-l-4 border-[#16A34A] pl-5">
                  <p className="font-(family-name:--font-yeseva) text-4xl text-[#052E10]">{t.v}</p>
                  <p className="mt-2 font-semibold text-[#0F172A]">{t.l}</p>
                  <p className="text-sm text-[#4B5563]">{t.n}</p>
                </div>
              ))}
            </div>
          </div>

          {project.impact && (
            <p className="max-w-3xl text-base leading-8 text-[#4B5563]">{project.impact}</p>
          )}
        </div>
      </section>

      {/* ================== 10 REFLECTIONS ================== */}
      <section className="bg-[#F0F2ED]/70 py-20">
        <div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_1.2fr]`}>
          <div className="space-y-4">
            <Eyebrow>11 · Reflections</Eyebrow>
            <H2>What the soil taught me</H2>
          </div>
          <div>
            {reflections.map((r) => (
              <div key={r.t} className="border-t border-[#0F172A]/20 py-5">
                <h3 className="text-lg font-bold text-[#0F172A]">{r.t}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-6 text-[#4B5563]">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============== 11 ABOUT THE DESIGNER ============== */}
      <section className="py-24">
        <div className={`${wrap} grid items-center gap-16 lg:grid-cols-[420px_1fr]`}>
          <div className="relative mx-auto w-full max-w-105">
            <div className="pointer-events-none absolute -right-10 -top-16 h-143.25 w-117 rotate-50 rounded-full border border-[#16A34A]/40" />
            <Slot
              src={IMAGES.designer}
              label="Designer portrait (420×525)"
              alt="Portrait of the designer"
              className="relative aspect-420/525 w-full rounded-b-3xl rounded-t-[200px] bg-[#052E10]"
            />
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <Eyebrow>12 · About the designer</Eyebrow>
              <h2 className="font-(family-name:--font-yeseva) text-5xl text-[#0F172A] sm:text-6xl">
                Hi, I&rsquo;m Khaled Ammar.
              </h2>
              <p className="font-(family-name:--font-instrument) text-3xl italic text-[#16A34A]">
                Lead UX / UI Designer
              </p>
            </div>
            <p className="max-w-2xl text-lg leading-8 text-[#4B5563]">
              I design calm, data-rich mobile products for people who work with their hands. On{" "}
              {project.title} I led the end-to-end experience — from field research and information
              architecture to the design system and 70+ high-fidelity screens — partnering closely
              with product, engineering, and AI research.
            </p>
            <div className="rounded-2xl border-l-4 border-[#16A34A] bg-white/70 p-6">
              <p className="font-(family-name:--font-geist-mono) text-[11px] font-semibold uppercase text-[#16A34A]">
                My objective
              </p>
              <p className="mt-2 max-w-xl leading-7 text-[#0F172A]">
                To turn complex technology into tools that feel human and trustworthy — joining a
                product team where research-led design measurably improves people&rsquo;s livelihoods.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-[#052E10]/15 px-4 py-2 text-[13px] font-semibold text-[#052E10]"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/contact"
                className="rounded-full bg-[#052E10] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#16A34A]"
              >
                Let&rsquo;s work together →
              </Link>
              <Link
                href="/projects"
                className="rounded-full border border-[#052E10]/30 px-7 py-3.5 text-sm font-semibold text-[#052E10] transition hover:border-[#16A34A] hover:text-[#16A34A]"
              >
                View portfolio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ======================== FOOTER ======================== */}
      <footer className="bg-[#052E10]">
        <div className={`${wrap} flex items-end justify-between gap-6 py-16`}>
          <div>
            <p className="font-(family-name:--font-geist-mono) text-xs font-semibold uppercase text-[#A7F3D0]">
              Thanks for reading
            </p>
            <p className="mt-3 font-(family-name:--font-yeseva) text-5xl text-white sm:text-[56px]">
              {project.title}
            </p>
          </div>
          <a
            href="#top"
            className="rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#A7F3D0] hover:text-[#A7F3D0]"
          >
            Back to top ↑
          </a>
        </div>
      </footer>
    </article>
  );
}