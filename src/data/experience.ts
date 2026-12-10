
/** First year shown on the timeline. */
export const START_YEAR = 2022;

export const TOTAL = 60;

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Month index counted from Jan of START_YEAR. */
export const fmt = (m: number) => `${MONTHS[m % 12]} ${START_YEAR + Math.floor(m / 12)}`;

export const mo = (year: number, month: number) => (year - START_YEAR) * 12 + (month - 1);

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

export const HERO = {
  title: "My experience, month by month.",
  text: "Study, work and projects on one timeline. Move the playhead to see what I was doing in any month.",
};

/* ------------------------------------------------------------------ */
/*  Timeline                                                           */
/* ------------------------------------------------------------------ */

/** Track order matters: an item's `track` is its index here. */
export const tracks = ["Degree", "Thesis", "Work", "Projects", "Certificates"] as const;

export const TRACK = { degree: 0, thesis: 1, work: 2, projects: 3, certificates: 4 } as const;

export type Item = {
  id: string;
  track: number;
  start: number;
  end: number; // exclusive
  title: string;
  org: string;
  when: string;
  points: string[];
  tags: string[];
  chip?: string; // optional: adds a "Jump to" button with this label
};

// ADD NEW EXPERIENCE HERE: copy one object, change the dates, track and text.
// Keep items on the same track from overlapping in time, or their bars draw on top of each other.
export const items: Item[] = [
  {
    id: "degree",
    track: TRACK.degree,
    start: mo(2022, 9),
    end: mo(2026, 11),
    title: "B.Sc. in Computer Science and Engineering",
    org: "Premier University Chittagong",
    when: "2022 – 2026",
    points: ["CGPA 3.47 out of 4.00."],
    tags: [],
  },
  {
    id: "thesis",
    chip: "Thesis",
    track: TRACK.thesis,
    start: mo(2026, 1),
    end: mo(2026, 11),
    title: "Thesis: fault detection in algorithm flowcharts",
    org: "Premier University Chittagong",
    when: "2026",
    points: [
      "Built EACF, an ensemble that finds six kinds of visual faults in flowcharts, including handwritten ones.",
      "Annotated an 840-image benchmark and compared five detectors.",
    ],
    tags: ["Python", "PyTorch", "Ultralytics"],
  },
  {
    id: "nexgenix",
    chip: "NexGenix",
    track: TRACK.work,
    start: mo(2025, 11),
    end: mo(2026, 3),
    title: "UI/UX Designer Intern",
    org: "NexGenix Ltd., IT Business Incubator, CUET",
    when: "Nov 2025 – Feb 2026",
    points: [
      "Designed 6 web and mobile apps in Figma, from wireframes to prototypes.",
      "Made 70+ mockups for mobile, tablet, laptop and desktop.",
      "Ran user research and A/B tests to check design decisions.",
      "Worked with developers to turn designs into an MVP.",
    ],
    tags: ["Figma", "User research", "A/B testing", "Responsive"],
  },

  /* ---------------- Projects track ---------------- */

  {
    id: "railway-ticket",
    chip: "Railway Tickets",
    track: TRACK.projects,
    start: mo(2024, 12),
    end: mo(2025, 5),
    title: "Railway Ticket Booking System",
    org: "University course project · Lead UI Designer and front-end developer",
    when: "Dec 2024 – Apr 2025",
    points: [
      "Developed the user interface for a railway ticket booking system.",
      "Implemented responsive design for optimal performance across devices.",
    ],
    tags: ["Laravel", "Bootstrap", "JavaScript", "API integration", "Database management"],
  },
  {
    id: "railway-crossing",
    chip: "Railway Crossing",
    track: TRACK.projects,
    start: mo(2025, 7),
    end: mo(2025, 10),
    title: "Railway Crossing Management System",
    org: "University course project · Lead Designer and architect",
    when: "Jul 2025 – Sep 2025",
    points: [
      "Developed the user interface for a railway crossing management system.",
      "Designed the system architecture for efficient management of railway crossings.",
      "Implemented real-time monitoring and control of crossings using sensors and Python-based algorithms.",
    ],
    tags: ["Microcontroller", "Python", "IoT", "Database management", "System architecture"],
  },
  {
    id: "aspire",
    chip: "Aspire",
    track: TRACK.projects,
    start: mo(2025, 12),
    end: mo(2026, 2),
    title: "Aspire Internship Program website",
    org: "NexGenix Ltd. · Lead UI/UX Designer",
    when: "Dec 2025 – Jan 2026",
    points: [
      "Designed 20+ screens for the program's website.",
      "Set the visual direction and kept the site consistent.",
    ],
    tags: ["Figma", "User flows", "Prototyping"],
  },
  // TODO: the three months below are placeholders. Replace with the real dates.
  {
    id: "law-buds",
    chip: "LAW-BUDS",
    track: TRACK.projects,
    start: mo(2026, 10),
    end: mo(2026, 11),
    title: "LAW-BUDS",
    org: "Personal project · UI/UX Designer and developer",
    when: "Mar 2026 – Apr 2026",
    points: [
      "Designed a one-tap start-and-stop flow so tracking time takes no effort.",
      "Grouped tracked time by task and built a summary view that shows where the day went.",
    ],
    tags: ["Figma", "React", "Next.js", "Tailwind CSS"],
  },
  {
    id: "dukan",
    chip: "DUKAN",
    track: TRACK.projects,
    start: mo(2026, 5),
    end: mo(2026, 7),
    title: "DUKAN",
    org: "Product concept · UI/UX Designer and developer",
    when: "May 2026 – Jun 2026",
    points: [
      "Designed a CRM and business management platform for businesses from small shops to larger organizations.",
      "Structured inventory, customer and sales management into one interface.",
    ],
    tags: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "natureverse",
    chip: "NatureVerse",
    track: TRACK.projects,
    start: mo(2026, 7),
    end: mo(2026, 10),
    title: "NatureVerse",
    org: "Mobile app for novice farmers · Lead UI/UX Designer",
    when: "Jul 2026 – Sep 2026",
    points: [
      "Designed crop recommendations from soil data (N, P, K, pH).",
      "Designed the flows for AI crop disease detection.",
      "Helped prepare datasets and train the models behind it.",
    ],
    tags: ["Figma", "Mobile", "AI features", "Datasets"],
  },
  {
    id: "drive-fusion",
    chip: "DRIVE-Fusion",
    track: TRACK.projects,
    start: mo(2026, 10),
    end: mo(2026, 12),
    title: "DRIVE-Fusion",
    org: "Product concept · UI/UX Designer and developer",
    when: "Oct 2026 – Nov 2026",
    points: [
      "Designed a single workspace for browsing and organizing files from multiple cloud drives.",
      "Planned a workflow that removes the need to switch between storage platforms.",
    ],
    tags: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },

  /* ---------------- Certificates track ---------------- */

  {
    id: "cert-ux",
    track: TRACK.certificates,
    start: mo(2024, 12),
    end: mo(2025, 2),
    title: "User Experience (UX Design)",
    org: "EDGE Project, Bangladesh Computer Council, ICT Division",
    when: "2025",
    points: ["Certificate."],
    tags: [],
  },
  {
    id: "cert-aspire",
    track: TRACK.certificates,
    start: mo(2025, 11),
    end: mo(2026, 3),
    title: "Aspire Internship Program",
    org: "PDA, held at ITBI, CUET",
    when: "2026",
    points: ["Certificate."],
    tags: [],
  },
];

/** Month the playhead starts on (index, can be fractional). */
export const INITIAL_MONTH = mo(2025, 12) + 0.5;

/* ------------------------------------------------------------------ */
/*  NexGenix numbers                                                   */
/* ------------------------------------------------------------------ */

export const nexgenix = {
  heading: "What I did at NexGenix.",
  text: "UI/UX Designer Intern, Nov 2025 to Feb 2026, at the NexGenix Ltd. IT Business Incubator, CUET.",
  stats: [
    { to: 6, suffix: "", label: "web and mobile apps designed in Figma" },
    { to: 70, suffix: "+", label: "mockups across mobile, tablet, laptop and desktop" },
    { to: 20, suffix: "+", label: "screens for the Aspire Internship website" },
  ],
};

/* ------------------------------------------------------------------ */
/*  Screen sizes demo (the soil report card)                           */
/* ------------------------------------------------------------------ */

export const soilStats: [label: string, percent: number][] = [
  ["Nitrogen", 72],
  ["Phosphorus", 38],
  ["Potassium", 55],
  ["pH", 64],
];

/* ------------------------------------------------------------------ */
/*  Thesis results (mAP@0.5:0.95)                                      */
/* ------------------------------------------------------------------ */

export const thesis = {
  title: "Automated Fault Detection and Localization in Algorithm Flowchart",
  scaleMax: 0.5,
  results: [
    { id: "single", label: "Best single detector", v: 0.435, note: "The strongest of the five detectors I compared, used on its own." },
    { id: "eacf", label: "EACF (cross-fitted)", v: 0.4628, note: "My method. It anchors each fault class on its most reliable model, and it beats every single detector." },
    { id: "vote", label: "Confidence-weighted voting", v: 0.4841, note: "A simpler ensemble that still scored higher than EACF. EACF's edge over simple voting needs confirming on an independent validation set." },
  ],
  /** index in `results` selected on first paint */
  initial: 1,
};

/* ------------------------------------------------------------------ */
/*  Education                                                          */
/* ------------------------------------------------------------------ */

export const education = {
  years: "2022 – 2026",
  school: "Premier University Chittagong",
  degree: "B.Sc. in Computer Science and Engineering",
  cgpa: 3.47,
  cgpaMax: 4.0,
};

export const languages = [
  { name: "Bangla", level: 4, label: "Native" },
  { name: "English", level: 3, label: "Intermediate" },
  { name: "Hindi", level: 2, label: "Conversational" },
];

/* ------------------------------------------------------------------ */
/*  Contact                                                            */
/* ------------------------------------------------------------------ */

export const EMAIL = "khaledammartz@gmail.com";

export const links = [
  { k: "LinkedIn", v: "khaled-ammar-a66a94340", href: "https://www.linkedin.com/in/khaled-ammar-a66a94340" },
  { k: "GitHub", v: "KhaledAmmarTZ", href: "https://github.com/KhaledAmmarTZ" },
];

export const LOCATION = "Based in Chittagong, Bangladesh.";