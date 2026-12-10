"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Instrument_Serif } from "next/font/google";
import Navbar from "@/components/Navbar";
import {
  items,
  TRACK,
  education,
  thesis,
  nexgenix,
  languages,
  links as socialLinks,
  EMAIL,
  LOCATION,
} from "@/data/experience";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal"],
});

/* ------------------------------------------------------------------ */
/*  Things that are NOT in experience.ts (edit here if you want)       */
/* ------------------------------------------------------------------ */

const NAME = "Khaled Ammar";
const ROLE = "UI/UX Designer";
const HEADLINE = "Clear interfaces, designed to be built.";
const INTRO =
  "I'm a UI/UX designer and Computer Science graduate who works in Figma and ships with React and Tailwind CSS. I care about products that are simple to use and realistic to build.";

/** External links for items, keyed by the item's `id` in experience.ts. */
const itemLinks: Record<string, { href: string; label: string }> = {
  aspire: {
    href: "https://aspireinternship.thenexgenix.com/",
    label: "Visit the website",
  },
};

/** Skills that are not tags on any item in experience.ts. */
const toolsBefore = [
  {
    group: "UI/UX design",
    items: [
      "Figma",
      "Wireframing",
      "Prototyping",
      "User research",
      "Usability testing",
      "Design systems",
    ],
  },
  {
    group: "Motion",
    items: ["Figma Motion", "Micro-interactions", "Animated prototypes", "Smart Animate"],
  },
  {
    group: "Frontend",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Responsive design", "Git and GitHub", "VS Code"],
  },
];
const toolsAfter = [
  { group: "AI tools", items: ["Claude", "ChatGPT", "Gemini", "AI-assisted coding"] },
  { group: "Video (beginner)", items: ["DaVinci Resolve"] },
];

/* ------------------------------------------------------------------ */
/*  Everything below is derived from experience.ts                     */
/* ------------------------------------------------------------------ */

const byId = (id: string) => items.find((i) => i.id === id);

const joinList = (list: string[]) =>
  list.length <= 1
    ? list.join("")
    : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;

const shortOrg = (org: string) => org.split(",")[0].split(" · ")[0];

const trackLabel: Record<number, string> = {
  [TRACK.thesis]: "Thesis",
  [TRACK.work]: "Work",
  [TRACK.projects]: "Project",
};

// Work timeline: thesis, work and projects, newest first.
const work = items
  .filter((i) => i.track === TRACK.thesis || i.track === TRACK.work || i.track === TRACK.projects)
  .sort((a, b) => b.start - a.start || b.end - a.end);

// Certificates, newest first.
const certifications = items
  .filter((i) => i.track === TRACK.certificates)
  .sort((a, b) => b.start - a.start);

// Latest job, used in the facts row.
const latestJob = items
  .filter((i) => i.track === TRACK.work)
  .sort((a, b) => b.start - a.start)[0];

const allTags = Array.from(new Set(items.flatMap((i) => i.tags)));

// Tags from your items that are not already listed in the static groups.
const listed = [...toolsBefore, ...toolsAfter].flatMap((g) => g.items.map((s) => s.toLowerCase()));
const extraTags = allTags.filter((tag) => {
  const t = tag.toLowerCase();
  return !listed.some((l) => l === t || l.startsWith(t));
});

const tools = [
  ...toolsBefore,
  ...(extraTags.length ? [{ group: "Also used in projects", items: extraTags }] : []),
  ...toolsAfter,
];

const frontendStack = ["React", "Next.js", "TypeScript", "Tailwind CSS"].filter((s) =>
  allTags.includes(s)
);

const location = LOCATION.replace(/^Based in\s+/i, "").replace(/\.$/, "");
const degreeShort = education.degree.replace(/^B\.Sc\./, "BSc");
const field = education.degree.replace(/^B\.?Sc\.?\s+in\s+/i, "");
const years = education.years.replace(/\s*–\s*/, "–");

const facts = [
  { label: "Based in", value: location },
  { label: "Studied", value: `${degreeShort}, ${education.school} (${years})` },
  ...(latestJob
    ? [{ label: "Experience", value: `${latestJob.title}, ${shortOrg(latestJob.org)}` }]
    : []),
  { label: "Languages", value: languages.map((l) => l.name).join(", ") },
];

const numbers = nexgenix.stats.map((s) => ({
  value: `${s.to}${s.suffix}`,
  label: s.label,
}));

const contactLinks = [
  { label: "Email", href: `mailto:${EMAIL}` },
  ...socialLinks.map((l) => ({ label: l.k, href: l.href })),
];

const storyProjects = ["aspire", "natureverse"]
  .map(byId)
  .filter((i): i is NonNullable<ReturnType<typeof byId>> => Boolean(i))
  .map((i) => i.title);

const appsCount = nexgenix.stats[0]?.to;

/* ------------------------------------------------------------------ */
/*  Styling                                                            */
/* ------------------------------------------------------------------ */

/*
  Background and base text color come from globals.css (--background / --foreground).
  Light mode uses a darker orange for text (#B8470F) because #FF7A3D is too
  low-contrast on the cream background. Fills and lines use #FF7A3D.
*/
const themeCss = `
.about-theme {
  --bg: var(--background);
  --fg: var(--foreground);
  --fg-1: rgba(11, 11, 15, 0.9);
  --fg-2: rgba(11, 11, 15, 0.75);
  --fg-3: rgba(11, 11, 15, 0.66);
  --fg-4: rgba(11, 11, 15, 0.6);
  --line: rgba(11, 11, 15, 0.12);
  --line-strong: rgba(11, 11, 15, 0.22);
  --surface: rgba(11, 11, 15, 0.03);
  --surface-2: rgba(11, 11, 15, 0.05);
  --accent: #B8470F;
  --accent-fill: #FF7A3D;
  --accent-line: rgba(255, 122, 61, 0.8);
}
@media (prefers-color-scheme: dark) {
  .about-theme {
    --fg-1: rgba(240, 247, 255, 0.85);
    --fg-2: rgba(240, 247, 255, 0.65);
    --fg-3: rgba(240, 247, 255, 0.55);
    --fg-4: rgba(240, 247, 255, 0.5);
    --line: rgba(255, 255, 255, 0.1);
    --line-strong: rgba(255, 255, 255, 0.18);
    --surface: rgba(255, 255, 255, 0.015);
    --surface-2: rgba(255, 255, 255, 0.05);
    --accent: #FF7A3D;
    --accent-fill: #FF7A3D;
    --accent-line: rgba(255, 122, 61, 0.7);
  }
}
`;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function AboutPage() {
  const reduce = useReducedMotion();
  const timelineRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 70%", "end 60%"],
  });

  const handles = [
    "left-0 top-0 -translate-x-1/2 -translate-y-1/2",
    "right-0 top-0 translate-x-1/2 -translate-y-1/2",
    "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
    "bottom-0 right-0 translate-x-1/2 translate-y-1/2",
  ];

  return (
    <main className="about-theme min-h-screen overflow-x-hidden text-(--fg)">
      <style>{themeCss}</style>
      <Navbar />

      {/* HERO: the headline sits inside a design-tool selection frame */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-32 sm:px-8 sm:pt-40 lg:pb-28">
        <div className="relative w-fit max-w-full px-5 py-6 sm:px-8 sm:py-9">
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 border border-[#4DA3FF]"
            initial={reduce ? false : { clipPath: "inset(0% 100% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 1.1 }}
          >
            {handles.map((pos) => (
              <span
                key={pos}
                className={`absolute h-2.5 w-2.5 border border-[#4DA3FF] bg-(--bg) ${pos}`}
              />
            ))}
            <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap rounded bg-[#4DA3FF] px-2 py-1 text-xs font-medium text-[#06121F]">
              {NAME}, {ROLE}
            </span>
          </motion.span>

          <h1
            className={`${display.className} max-w-4xl text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.98] tracking-tight`}
          >
            {HEADLINE}
          </h1>
        </div>

        <p className="mt-16 max-w-xl text-base leading-8 text-(--fg-2) sm:text-lg">
          {INTRO}
        </p>

        <dl className="mt-16 grid gap-x-8 gap-y-8 border-t border-(--line) pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-(--fg-4)">{fact.label}</dt>
              <dd className="mt-2 text-sm leading-6 text-(--fg-1)">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* STORY */}
      <section className="border-t border-(--line)">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
          <div className="lg:sticky lg:top-28 lg:self-start">
            {/* Portrait: artboard-style label plus an offset accent outline */}
            <figure className="group mt-10 max-w-xs pb-3 pr-3 sm:max-w-sm">
              <div className="relative">
                <span
                  aria-hidden
                  className="absolute inset-0 translate-x-3 translate-y-3 rounded-md border border-(--accent-line) transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-1.5"
                />
                <div className="relative aspect-4/5 overflow-hidden rounded-md border border-(--line) bg-(--surface-2)">
                  <Image
                    src="/images/COVER_1.png"
                    alt={`Portrait of ${NAME}`}
                    fill
                    sizes="(min-width: 1024px) 24rem, 80vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </figure>
          </div>

          <div className="max-w-2xl space-y-6 text-base leading-8 text-(--fg-2) sm:text-lg">
            <p>
              {`I studied ${field} at ${education.school}. My thesis was "${thesis.title}", so I'm used to thinking in systems. I bring that to interfaces: clear flows, consistent components and no surprises.`}
            </p>
            <p>
              {`During my internship at ${latestJob ? shortOrg(latestJob.org) : "NexGenix Ltd."} I designed ${appsCount ?? "several"} web and mobile apps, ran user research and A/B tests, and worked with developers to get designs into MVPs.`}
              {storyProjects.length > 0 &&
                ` I also led the design of ${joinList(storyProjects)}.`}
            </p>
            <p>
              {`I build front ends with ${joinList(frontendStack.length ? frontendStack : ["React", "Tailwind CSS"])}, using Claude, ChatGPT and Gemini to move faster, so what I hand over is something I know can be built. Beyond design, I'm learning motion graphics and video editing with Figma Motion and DaVinci Resolve.`}
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
          <ul className="grid border-t border-(--line) md:grid-cols-3">
            {numbers.map((item, i) => (
              <li
                key={item.label}
                className={`py-8 md:px-8 md:py-10 ${
                  i === 0 ? "md:pl-0" : "md:border-l md:border-(--line)"
                } ${i < numbers.length - 1 ? "border-b border-(--line) md:border-b-0" : ""}`}
              >
                <p className={`${display.className} text-6xl text-(--accent)`}>
                  {item.value}
                </p>
                <p className="mt-3 max-w-[16rem] text-sm leading-6 text-(--fg-3)">
                  {item.label}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* WORK TIMELINE */}
      <section className="border-t border-(--line) bg-(--surface)">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
          <h2
            className={`${display.className} text-4xl leading-tight sm:text-5xl lg:sticky lg:top-28 lg:self-start`}
          >
            Recent work and experience.
          </h2>

          <ol ref={timelineRef} className="relative space-y-14 pl-8">
            <li aria-hidden className="pointer-events-none absolute inset-0 list-none">
              <span className="absolute bottom-0 left-0 top-0 w-px bg-(--line)" />
              <motion.span
                className="absolute bottom-0 left-0 top-0 w-px origin-top bg-(--accent-fill)"
                style={{ scaleY: reduce ? 1 : scrollYProgress }}
              />
            </li>

            {work.map((item) => {
              const link = itemLinks[item.id];
              return (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-9 top-2.5 h-2.25 w-2.25 rounded-full border border-(--accent-fill) bg-(--bg)"
                  />

                  <p className="text-sm text-(--fg-4)">
                    {item.when}
                    <span className="ml-3 rounded-full border border-(--line) px-2.5 py-0.5 text-xs text-(--fg-3)">
                      {trackLabel[item.track]}
                    </span>
                  </p>

                  <h3 className={`${display.className} mt-3 text-3xl sm:text-4xl`}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-(--accent)">{item.org}</p>

                  <ul className="mt-5 space-y-3 text-sm leading-7 text-(--fg-2) sm:text-base">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="relative pl-5 before:absolute before:left-0 before:top-3.5 before:h-px before:w-2.5 before:bg-(--accent-line)"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>

                  {link && (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-(--fg-1) underline decoration-(--line-strong) underline-offset-4 transition-colors hover:text-(--accent) hover:decoration-(--accent) ${focusRing}`}
                    >
                      {link.label}
                      <ArrowUpRight
                        size={15}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* TOOLS */}
      <section className="border-t border-(--line)">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
          <h2
            className={`${display.className} text-4xl leading-tight sm:text-5xl lg:sticky lg:top-28 lg:self-start`}
          >
            Tools I work with.
          </h2>

          <div>
            {tools.map((row) => (
              <div
                key={row.group}
                className="grid gap-3 border-t border-(--line) py-6 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6"
              >
                <h3 className="text-sm text-(--fg-4)">{row.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {row.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-(--line) px-3.5 py-1.5 text-sm text-(--fg-1)"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EDUCATION, CERTIFICATIONS, LANGUAGES */}
      <section className="border-t border-(--line) bg-(--surface)">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-3 lg:py-24">
          <div>
            <h2 className="text-lg font-medium">Education</h2>
            <p className="mt-5 text-sm leading-6 text-(--fg-1)">{education.degree}</p>
            <p className="mt-1 text-sm leading-6 text-(--fg-4)">
              {education.school}, {years}
            </p>
            <p className="mt-1 text-sm leading-6 text-(--fg-4)">
              CGPA {education.cgpa.toFixed(2)} / {education.cgpaMax.toFixed(2)}
            </p>
            <p className="mt-4 text-sm leading-6 text-(--fg-4)">Thesis: {thesis.title}.</p>
          </div>

          <div>
            <h2 className="text-lg font-medium">Certifications</h2>
            <ul className="mt-5 space-y-5">
              {certifications.map((cert) => (
                <li key={cert.id}>
                  <p className="text-sm leading-6 text-(--fg-1)">{cert.title}</p>
                  <p className="mt-1 text-sm leading-6 text-(--fg-4)">
                    {cert.org}, {cert.when}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-medium">Languages</h2>
            <ul className="mt-5 space-y-3">
              {languages.map((lang) => (
                <li
                  key={lang.name}
                  className="flex items-baseline justify-between gap-4 border-b border-(--line) pb-3 text-sm last:border-b-0"
                >
                  <span className="text-(--fg-1)">{lang.name}</span>
                  <span className="text-(--fg-4)">{lang.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="border-t border-(--line)">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
          <h2
            className={`${display.className} max-w-3xl text-5xl leading-[1.02] sm:text-6xl lg:text-7xl`}
          >
            Have something worth building?
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-(--fg-2)">
            See what I&apos;ve made, or get in touch about a project,
            collaboration or role.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/projects"
              className={`inline-flex items-center justify-center rounded-[10px] bg-[#FF7A3D] px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-[#FF9460] ${focusRing}`}
            >
              View projects
            </Link>
            <Link
              href="/contact"
              className={`inline-flex items-center justify-center rounded-[10px] border border-(--line-strong) px-6 py-3 text-sm font-medium text-(--fg-1) transition-colors hover:border-(--accent) hover:text-(--fg) ${focusRing}`}
            >
              Contact me
            </Link>
          </div>

          <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-(--line) pt-6">
            {contactLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={`group inline-flex items-center gap-1.5 text-sm text-(--fg-3) transition-colors hover:text-(--accent) ${focusRing}`}
                >
                  {link.label}
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}