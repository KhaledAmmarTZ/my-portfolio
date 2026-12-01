"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Instrument_Serif } from "next/font/google";
import Navbar from "@/components/Navbar";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal"],
});

const themeCss = `
.about-theme {
  color-scheme: light dark;
  --bg: #F6F6F3;
  --fg: #111115;
  --fg-1: rgba(17, 17, 21, 0.9);
  --fg-2: rgba(17, 17, 21, 0.75);
  --fg-3: rgba(17, 17, 21, 0.66);
  --fg-4: rgba(17, 17, 21, 0.6);
  --line: rgba(17, 17, 21, 0.12);
  --line-strong: rgba(17, 17, 21, 0.22);
  --surface: rgba(17, 17, 21, 0.03);
  --surface-2: rgba(17, 17, 21, 0.05);
  --accent: #7F6200;
  --accent-fill: #B8921A;
  --accent-line: rgba(184, 146, 26, 0.8);
}
@media (prefers-color-scheme: dark) {
  .about-theme {
    --bg: #0B0B0F;
    --fg: #FFFFFF;
    --fg-1: rgba(255, 255, 255, 0.85);
    --fg-2: rgba(255, 255, 255, 0.65);
    --fg-3: rgba(255, 255, 255, 0.55);
    --fg-4: rgba(255, 255, 255, 0.5);
    --line: rgba(255, 255, 255, 0.1);
    --line-strong: rgba(255, 255, 255, 0.18);
    --surface: rgba(255, 255, 255, 0.015);
    --surface-2: rgba(255, 255, 255, 0.05);
    --accent: #D4AF37;
    --accent-fill: #D4AF37;
    --accent-line: rgba(212, 175, 55, 0.7);
  }
}
`;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]";

const facts = [
  { label: "Based in", value: "Chattogram, Bangladesh" },
  {
    label: "Studied",
    value: "BSc in Computer Science and Engineering, Premier University Chittagong (2022–2026)",
  },
  { label: "Experience", value: "UI/UX Designer Intern, NexGenix Ltd." },
  { label: "Languages", value: "Bangla, English, Hindi" },
];

const numbers = [
  { value: "6", label: "web and mobile apps designed in Figma during my internship" },
  { value: "70+", label: "mockups across mobile, tablet, laptop and desktop sizes" },
  { value: "20+", label: "screens designed for the Aspire Internship Program website" },
];

const work = [
  {
    date: "Jul – Sep 2026",
    kind: "Project",
    title: "NatureVerse",
    role: "Lead UI/UX Designer and AI Model Designer",
    points: [
      "Designed a mobile app for novice farmers that recommends crops from soil parameters such as N, P, K and pH.",
      "Designed the user flows and interfaces for AI features like crop disease detection and other farming assistance tools.",
      "Co-created datasets with a teammate and helped train the machine learning models behind those features.",
    ],
  },
  {
    date: "Nov 2025 – Feb 2026",
    kind: "Internship",
    title: "UI/UX Designer Intern",
    role: "NexGenix Ltd., IT Business Incubator, CUET",
    points: [
      "Designed 6 web and mobile applications in Figma, from wireframes to interactive prototypes.",
      "Created 70+ mockups for four screen sizes so each product feels consistent on every device.",
      "Ran user research and A/B tests to validate design decisions and find usability problems.",
      "Worked with developers to turn designs into MVP implementations.",
    ],
  },
  {
    date: "Dec 2025 – Jan 2026",
    kind: "Project",
    title: "Aspire Internship Program website",
    role: "Lead UI/UX Designer",
    link: {
      href: "https://aspireinternship.thenexgenix.com/",
      label: "Visit the website",
    },
    points: [
      "Designed 20+ screens with a modern, interactive and user-centered interface.",
      "Defined the user flows, layouts and interactive prototypes, and kept the visual and usability direction consistent.",
    ],
  },
];

const tools = [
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
    items: ["React", "Tailwind CSS", "Responsive design", "Git and GitHub", "VS Code"],
  },
  {
    group: "AI tools",
    items: ["Claude", "ChatGPT", "Gemini", "AI-assisted coding"],
  },
  { group: "Video (beginner)", items: ["DaVinci Resolve"] },
];

const certifications = [
  {
    title: "User Experience (UX Design)",
    meta: "EDGE Project, Bangladesh Computer Council (BCC), ICT Division, 2025",
  },
  {
    title: "Aspire Internship Program",
    meta: "PDA, held at IT Business Incubator (ITBI), CUET, 2026",
  },
];

const languages = [
  { name: "Bangla", level: "Native" },
  { name: "English", level: "Intermediate" },
  { name: "Hindi", level: "Conversational" },
];

const links = [
  { label: "Email", href: "mailto:khaledammartz@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/khaled-ammar-a66a94340" },
  { label: "GitHub", href: "https://github.com/KhaledAmmarTZ" },
];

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
    <main className="about-theme min-h-screen overflow-x-hidden bg-[var(--bg)] text-[var(--fg)]">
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
                className={`absolute h-2.5 w-2.5 border border-[#4DA3FF] bg-[var(--bg)] ${pos}`}
              />
            ))}
            <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap rounded bg-[#4DA3FF] px-2 py-1 text-xs font-medium text-[#06121F]">
              Khaled Ammar, UI/UX Designer
            </span>
          </motion.span>

          <h1
            className={`${display.className} max-w-4xl text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.98] tracking-tight`}
          >
            Clear interfaces, designed to be built.
          </h1>
        </div>

        <p className="mt-16 max-w-xl text-base leading-8 text-[var(--fg-2)] sm:text-lg">
          I&apos;m a UI/UX designer and Computer Science graduate who works in Figma
          and ships with React and Tailwind CSS. I care about products that are
          simple to use and realistic to build.
        </p>

        <dl className="mt-16 grid gap-x-8 gap-y-8 border-t border-[var(--line)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-[var(--fg-4)]">{fact.label}</dt>
              <dd className="mt-2 text-sm leading-6 text-[var(--fg-1)]">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* STORY */}
      <section className="border-t border-[var(--line)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
          <div className="lg:sticky lg:top-28 lg:self-start">

            {/* Portrait: artboard-style label plus an offset gold outline */}
            <figure className="group mt-10 max-w-xs pb-3 pr-3 sm:max-w-sm">

              <div className="relative">
                <span
                  aria-hidden
                  className="absolute inset-0 translate-x-3 translate-y-3 rounded-md border border-[var(--accent-line)] transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-1.5"
                />
                <div className="relative aspect-[4/5] overflow-hidden rounded-md border border-[var(--line)] bg-[var(--surface-2)]">
                  <Image
                    src="/images/COVER_1.png"
                    alt="Portrait of Khaled Ammar"
                    fill
                    sizes="(min-width: 1024px) 24rem, 80vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </figure>
          </div>

          <div className="max-w-2xl space-y-6 text-base leading-8 text-[var(--fg-2)] sm:text-lg">
            <p>
              I studied Computer Science and Engineering at Premier University
              Chittagong. My thesis was on automated fault detection in algorithm
              flowcharts, so I&apos;m used to thinking in systems. I bring that to
              interfaces: clear flows, consistent components and no surprises.
            </p>
            <p>
              During my internship at NexGenix Ltd. I designed six web and mobile
              apps, ran user research and A/B tests, and worked with developers to
              get designs into MVPs. I also led the design of the Aspire Internship
              Program website and of NatureVerse, a mobile app that helps new
              farmers choose crops.
            </p>
            <p>
              I build front ends with React and Tailwind CSS, using Claude,
              ChatGPT and Gemini to move faster, so what I hand over is something
              I know can be built. Beyond design, I&apos;m learning motion graphics
              and video editing with Figma Motion and DaVinci Resolve.
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
          <ul className="grid border-t border-[var(--line)] md:grid-cols-3">
            {numbers.map((item, i) => (
              <li
                key={item.value}
                className={`py-8 md:px-8 md:py-10 ${
                  i === 0 ? "md:pl-0" : "md:border-l md:border-[var(--line)]"
                } ${i < numbers.length - 1 ? "border-b border-[var(--line)] md:border-b-0" : ""}`}
              >
                <p className={`${display.className} text-6xl text-[var(--accent)]`}>
                  {item.value}
                </p>
                <p className="mt-3 max-w-[16rem] text-sm leading-6 text-[var(--fg-3)]">
                  {item.label}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* WORK TIMELINE */}
      <section className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28">
          <h2
            className={`${display.className} text-4xl leading-tight sm:text-5xl lg:sticky lg:top-28 lg:self-start`}
          >
            Recent work and experience.
          </h2>

          <ol ref={timelineRef} className="relative space-y-14 pl-8">
            <span
              aria-hidden
              className="absolute bottom-0 left-0 top-0 w-px bg-[var(--line)]"
            />
            <motion.span
              aria-hidden
              className="absolute bottom-0 left-0 top-0 w-px origin-top bg-[var(--accent-fill)]"
              style={{ scaleY: reduce ? 1 : scrollYProgress }}
            />

            {work.map((item) => (
              <li key={item.title} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-9 top-2.5 h-[9px] w-[9px] rounded-full border border-[var(--accent-fill)] bg-[var(--bg)]"
                />

                <p className="text-sm text-[var(--fg-4)]">
                  {item.date}
                  <span className="ml-3 rounded-full border border-[var(--line)] px-2.5 py-0.5 text-xs text-[var(--fg-3)]">
                    {item.kind}
                  </span>
                </p>

                <h3 className={`${display.className} mt-3 text-3xl sm:text-4xl`}>
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--accent)]">{item.role}</p>

                <ul className="mt-5 space-y-3 text-sm leading-7 text-[var(--fg-2)] sm:text-base">
                  {item.points.map((point) => (
                    <li
                      key={point}
                      className="relative pl-5 before:absolute before:left-0 before:top-3.5 before:h-px before:w-2.5 before:bg-[var(--accent-line)]"
                    >
                      {point}
                    </li>
                  ))}
                </ul>

                {item.link && (
                  <a
                    href={item.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--fg-1)] underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] ${focusRing}`}
                  >
                    {item.link.label}
                    <ArrowUpRight
                      size={15}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TOOLS */}
      <section className="border-t border-[var(--line)]">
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
                className="grid gap-3 border-t border-[var(--line)] py-6 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6"
              >
                <h3 className="text-sm text-[var(--fg-4)]">{row.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {row.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-sm text-[var(--fg-1)]"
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
      <section className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-3 lg:py-24">
          <div>
            <h2 className="text-lg font-medium">Education</h2>
            <p className="mt-5 text-sm leading-6 text-[var(--fg-1)]">
              BSc in Computer Science and Engineering
            </p>
            <p className="mt-1 text-sm leading-6 text-[var(--fg-4)]">
              Premier University Chittagong, 2022–2026
            </p>
            <p className="mt-1 text-sm leading-6 text-[var(--fg-4)]">CGPA 3.46 / 4.00</p>
            <p className="mt-4 text-sm leading-6 text-[var(--fg-4)]">
              Thesis: Automated Fault Detection and Localization in Algorithm
              Flowchart.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-medium">Certifications</h2>
            <ul className="mt-5 space-y-5">
              {certifications.map((cert) => (
                <li key={cert.title}>
                  <p className="text-sm leading-6 text-[var(--fg-1)]">{cert.title}</p>
                  <p className="mt-1 text-sm leading-6 text-[var(--fg-4)]">{cert.meta}</p>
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
                  className="flex items-baseline justify-between gap-4 border-b border-[var(--line)] pb-3 text-sm last:border-b-0"
                >
                  <span className="text-[var(--fg-1)]">{lang.name}</span>
                  <span className="text-[var(--fg-4)]">{lang.level}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="border-t border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 lg:py-32">
          <h2
            className={`${display.className} max-w-3xl text-5xl leading-[1.02] sm:text-6xl lg:text-7xl`}
          >
            Have something worth building?
          </h2>

          <p className="mt-6 max-w-xl text-base leading-8 text-[var(--fg-2)]">
            See what I&apos;ve made, or get in touch about a project,
            collaboration or role.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/projects"
              className={`inline-flex items-center justify-center rounded-[10px] bg-[#D4AF37] px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-[#E1BF55] ${focusRing}`}
            >
              View projects
            </Link>
            <Link
              href="/contact"
              className={`inline-flex items-center justify-center rounded-[10px] border border-[var(--line-strong)] px-6 py-3 text-sm font-medium text-[var(--fg-1)] transition-colors hover:border-[var(--accent)] hover:text-[var(--fg)] ${focusRing}`}
            >
              Contact me
            </Link>
          </div>

          <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-[var(--line)] pt-6">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={`group inline-flex items-center gap-1.5 text-sm text-[var(--fg-3)] transition-colors hover:text-[var(--accent)] ${focusRing}`}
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