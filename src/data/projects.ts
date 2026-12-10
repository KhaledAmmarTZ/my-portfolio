export type Project = {
  id: number;
  title: string;
  category: string;
  image: string;

  /** Which row of the Projects section it shows in: 1 = top row (flows left), 2 = bottom row (flows right) */
  row?: 1 | 2;

  overview: string;

  problem: string[];
  solution: string[];

  info: {
    client: string;
    duration: string;
    role: string;
  };

  technologies: string[];
  impact: string;

  github?: string;
  figma?: string;

  featured?: boolean;   // show on the skills page (first 3 are used)
  stat?: string;        
  statLabel?: string;
};

// hides the "Coming Soon" placeholders from the skills page
export const isPublished = (p: Project) => p.category !== "Coming Soon";

export const projects: Project[] = [
  {
    id: 1,
    title: "Nature Verse",
    category: "Mobile App",
    image: "/images/Natureverse Cover.png",
    row: 1,

    overview:
      "An AI-powered content generation platform designed to help creators generate blogs, ads, and scripts efficiently.",

    problem: [
      "Creating a scalable architecture that could handle complex data visualizations",
      "Ensuring real-time collaboration features worked seamlessly across devices",
      "Building an intuitive interface for non-technical users",
      "Optimizing performance for large datasets",
    ],

    solution: [
      "Implemented a modular component system using React and TypeScript",
      "Utilized WebSocket connections for real-time data synchronization",
      "Conducted extensive user testing and iterative design improvements",
      "Employed virtual scrolling and data pagination techniques",
    ],

    info: {
      client: "Internal Project",
      duration: "3 Months",
      role: "Full Stack Developer",
    },

    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "WebSocket",
      "Tailwind",
    ],

    impact:
      "Reduced content creation time by 65% and improved system efficiency with real-time collaboration support.",

    github: "https://github.com/yourusername/natureverse",
    figma: "https://www.figma.com/design/your-file",

    featured: true,
    stat: "NPK",
    statLabel: "soil data in, crop recommendations out",

  },

  {
    id: 2,
    title: "EACF-Expert-Anchored Consensus Fusion",
    category: "Computer Vision · ML Research",
    image: "/motion/eacf-cover.svg",
    row: 2,

    overview:
      "An ensemble learning framework and Windows prototype that localizes six visual faults in algorithm flowcharts, including handwritten diagrams.",

    problem: [
      "Manual flowchart review is slow and inconsistent, especially for photographed or hand-drawn diagrams",
      "No public dataset existed for flowchart fault localization",
      "Individual detectors disagree, and naive ensembling can hurt precision",
    ],

    solution: [
      "Built and annotated an 840-image benchmark (750 development + 90 independent test images)",
      "Compared five detectors: YOLOv8l, YOLO26m, RT-DETR-L, RT-DETRv2 and Faster R-CNN",
      "Designed Expert-Anchored Consensus Fusion (EACF), which anchors each fault class on its most reliable model",
      "Prototyped a Windows desktop tool for comparing detectors and ensemble strategies",
    ],

    info: {
      client: "Thesis Project",
      duration: "2026",
      role: "Research & ML Engineering",
    },
    technologies: ["Python", "PyTorch", "Ultralytics", "Hugging Face", "Torchvision", "Google Colab"],
    impact:
      "Cross-fitted EACF reached 0.4628 mAP@0.5:0.95, above the best single model (0.4350). Confidence-weighted voting remained stronger (0.4841), so the advantage over simple voting still needs confirmation on an independent validation set.", 
    
    github: "https://github.com/yourusername/natureverse",
    
    featured: true,
    stat: "0.4628",
    statLabel: "mAP@0.5:0.95, above the best single model (0.4350)",
  },

  {
    id: 3,
    title: "LAW-BUDS",
    category: "Productivity App", // TODO: Mobile App, Web App, etc.
    image: "/images/lawbuds/lawbuds-cover.svg", // TODO: swap for a real cover image
    row: 1,

    overview:
      "Buddy is a time-tracking app that helps people see where their hours go and plan their day around it.",

    problem: [
      "People lose track of time across tasks and only notice at the end of the day",
      "Most trackers need too much manual input, so people stop using them",
      "Plain lists of hours are hard to read at a glance",
    ],

    solution: [
      "Designed a quick start-and-stop flow so tracking takes one tap",
      "Grouped tracked time by task so the day reads at a glance",
      "Built a simple summary view that shows where the time went",
    ],

    info: {
      client: "Personal Project", // TODO
      duration: "2026",           // TODO
      role: "UI/UX Design & Development", // TODO
    },

    technologies: ["Figma", "React", "Next.js", "Tailwind CSS"], // TODO: what you actually used

    impact:
      "A working prototype of a one-tap time tracker.", // TODO: add a real result when you have one

    featured: true,
    stat: "Buddy",
    statLabel: "Keep track of your time",
  },


  {
    id: 4,
    title: "DUKAN",
    category: "CRM · Business Management",
    image: "/images/dukan/dukan-cover.svg",
    row: 1,

    overview:
      "A comprehensive business management and CRM platform designed to help businesses of all sizes manage their daily operations. From small retail shops to large factories, DUKAN provides a centralized system for organizing customers, inventory, sales, and business activities.",

    problem: [
      "Small and medium-sized businesses often rely on manual processes to manage daily operations",
      "Managing inventory, sales, customers, and business records across separate systems creates inefficiencies",
      "Larger businesses need scalable management solutions that can adapt to different operational workflows",
      "Business owners lack a centralized overview of their operations and performance",
    ],

    solution: [
      "Designed a centralized CRM and business management platform for different business types",
      "Structured the system to support inventory, customer, and sales management",
      "Focused on a scalable architecture that can accommodate both small shops and larger organizations",
      "Designed an intuitive interface to simplify everyday business operations",
    ],

    info: {
      client: "Product Concept",
      duration: "2026",
      role: "UI/UX Design & Development",
    },

    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
    ],

    impact:
      "Designed a unified business management concept that brings essential CRM and operational workflows into one platform.",

    featured: false,
    stat: "DUKAN",
    statLabel: "One platform for complete business management",
  },

  {
    id: 5,
    title: "DRIVE-Fusion",
    category: "Productivity · Cloud Management",
    image: "/images/drivefusion/1st.png",
    row: 1,

    overview:
      "An all-in-one cloud drive management platform designed to bring multiple drive services into one centralized workspace. DRIVE-Fusion aims to simplify file organization, access, and management by allowing users to work with their cloud storage from a single application.",

    problem: [
      "Users often manage files across multiple cloud storage platforms",
      "Switching between different drive services makes file management time-consuming",
      "Files become difficult to organize and locate when scattered across multiple accounts",
      "Managing different cloud storage services separately creates an inconsistent user experience",
    ],

    solution: [
      "Developed the concept of a unified workspace for accessing multiple drive services",
      "Designed a centralized interface for browsing and organizing cloud files",
      "Focused on simplifying file discovery and management across connected drives",
      "Planned an intuitive workflow to reduce the need to switch between storage platforms",
    ],

    info: {
      client: "Product Concept",
      duration: "2026",
      role: "UI/UX Design & Development",
    },

    technologies: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
    ],

    impact:
      "A unified cloud storage management concept focused on making multiple drive services accessible through one workspace.",

    featured: false,
    stat: "1 Workspace",
    statLabel: "Multiple cloud drives, managed in one place",
  },

  {
    id: 6,
    title: "Laravel Railway",
    category: "Web Application · Academic Project",
    image: "/images/lara_rail/laravel-railway-cover.svg",
    row: 2,

    overview:
      "A railway management web application developed as part of a university Software Development course. Built collaboratively with a teammate, the project focused on applying software engineering principles and Laravel development to solve railway-related management challenges.",

    problem: [
      "Railway-related information and management processes can become difficult to organize manually",
      "A structured system is needed to manage railway operations and related information",
      "The project required translating software development concepts into a functional application",
      "Collaborative development required clear task distribution and integration of different components",
    ],

    solution: [
      "Developed a web-based railway management application using the Laravel framework",
      "Collaborated with a teammate throughout the software development lifecycle",
      "Applied structured backend development and database management concepts",
      "Focused on building an organized application with a clear user workflow",
    ],

    info: {
      client: "University Course Project",
      duration: "Academic Project",
      role: "Full Stack Developer · Team Project",
    },

    technologies: [
      "PHP",
      "Laravel",
      "MySQL",
      "HTML",
      "CSS",
      "JavaScript",
    ],

    impact:
      "Successfully applied university software development concepts through a collaborative Laravel-based railway management project.",

    featured: false,
    stat: "Laravel",
    statLabel: "Collaborative railway management web application",
  },

  {
    id: 7,
    title: "Railway Crossing Management",
    category: "IoT · Embedded Systems · Academic Project",
    image: "/images/mcp_rail_crossing/railway-crossing-cover.svg",
    row: 2,

    overview:
      "An Arduino-based railway crossing management system developed as part of a university course project. The project explores how embedded systems can automate railway crossing operations to improve safety and reduce the need for manual intervention.",

    problem: [
      "Manually operated railway crossings can introduce delays and human error",
      "Railway crossings require a reliable mechanism to alert road users when a train is approaching",
      "Coordinating warning signals and crossing barriers requires timely control",
      "The project required implementing a practical automation concept using embedded hardware",
    ],

    solution: [
      "Designed an Arduino-based railway crossing automation prototype",
      "Implemented control logic to coordinate railway crossing operations",
      "Explored automated warning indicators and barrier control mechanisms",
      "Applied embedded programming concepts to simulate a real-world railway safety system",
    ],

    info: {
      client: "University Course Project",
      duration: "Academic Project",
      role: "Embedded Systems Developer",
    },

    technologies: [
      "Arduino",
      "C++",
      "Embedded Systems",
      "Electronic Components",
      "Sensors",
    ],

    impact:
      "Demonstrated the practical application of Arduino and embedded systems concepts through an automated railway crossing prototype.",

    featured: false,
    stat: "Arduino",
    statLabel: "Automated railway crossing prototype",
  },

  {
    id: 8,
    title: "Design Project A", // TODO: real title
    category: "UI/UX Design · Mobile App", // TODO
    image: "/motion/ComingSoonCard1.gif", // TODO: real cover
    row: 1,

    overview: "Placeholder. Describe this design project in one or two sentences.", // TODO

    problem: ["Placeholder problem statement"], // TODO
    solution: ["Placeholder solution"], // TODO

    info: {
      client: "Personal Project", // TODO
      duration: "2026", // TODO
      role: "UI/UX Design",
    },

    technologies: ["Figma"], // TODO
    impact: "Placeholder result.", // TODO

    featured: false,
    stat: "Design",
    statLabel: "Placeholder design project",
  },

  {
    id: 9,
    title: "Design Project B", // TODO: real title
    category: "UI/UX Design · Web App", // TODO
    image: "/motion/ComingSoonCard2.gif", // TODO: real cover
    row: 1,

    overview: "Placeholder. Describe this design project in one or two sentences.", // TODO

    problem: ["Placeholder problem statement"], // TODO
    solution: ["Placeholder solution"], // TODO

    info: {
      client: "Personal Project", // TODO
      duration: "2026", // TODO
      role: "UI/UX Design",
    },

    technologies: ["Figma"], // TODO
    impact: "Placeholder result.", // TODO

    featured: false,
    stat: "Design",
    statLabel: "Placeholder design project",
  },

  {
    id: 10,
    title: "Design Project C", // TODO: real title
    category: "Motion Design · Figma", // TODO
    image: "/motion/ComingSoonCard4.gif", // TODO: real cover
    row: 1,

    overview: "Placeholder. Describe this design project in one or two sentences.", // TODO

    problem: ["Placeholder problem statement"], // TODO
    solution: ["Placeholder solution"], // TODO

    info: {
      client: "Personal Project", // TODO
      duration: "2026", // TODO
      role: "Motion & UI Design",
    },

    technologies: ["Figma"], // TODO
    impact: "Placeholder result.", // TODO

    featured: false,
    stat: "Motion",
    statLabel: "Placeholder design project",
  },

  {
    id: 11,
    title: "Build Project A", // TODO: real title
    category: "Web Application", // TODO
    image: "/motion/ComingSoonCard1.gif", // TODO: real cover
    row: 2,

    overview: "Placeholder. Describe this project in one or two sentences.", // TODO

    problem: ["Placeholder problem statement"], // TODO
    solution: ["Placeholder solution"], // TODO

    info: {
      client: "Personal Project", // TODO
      duration: "2026", // TODO
      role: "Full Stack Developer",
    },

    technologies: ["React", "Next.js"], // TODO
    impact: "Placeholder result.", // TODO

    featured: false,
    stat: "Web",
    statLabel: "Placeholder project",
  },

  {
    id: 12,
    title: "Build Project B", // TODO: real title
    category: "Machine Learning", // TODO
    image: "/motion/ComingSoonCard2.gif", // TODO: real cover
    row: 2,

    overview: "Placeholder. Describe this project in one or two sentences.", // TODO

    problem: ["Placeholder problem statement"], // TODO
    solution: ["Placeholder solution"], // TODO

    info: {
      client: "Personal Project", // TODO
      duration: "2026", // TODO
      role: "ML Engineer",
    },

    technologies: ["Python"], // TODO
    impact: "Placeholder result.", // TODO

    featured: false,
    stat: "ML",
    statLabel: "Placeholder project",
  },

  {
    id: 13,
    title: "Build Project C", // TODO: real title
    category: "Web Application", // TODO
    image: "/motion/ComingSoonCard3.gif", // TODO: real cover
    row: 2,

    overview: "Placeholder. Describe this project in one or two sentences.", // TODO

    problem: ["Placeholder problem statement"], // TODO
    solution: ["Placeholder solution"], // TODO

    info: {
      client: "Personal Project", // TODO
      duration: "2026", // TODO
      role: "ML Engineer",
    },

    technologies: ["Python"], // TODO
    impact: "Placeholder result.", // TODO

    featured: false,
    stat: "ML",
    statLabel: "Placeholder project",
  },

];