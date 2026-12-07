// ============================================================
// ALL YOUR CONTENT LIVES HERE. Edit text, links and dates freely.
// In descriptions, wrap words in **double stars** to make them bold.
// ============================================================

export const profile = {
  name: "Angelica Singh",
  email: "angelicasingh2004@gmail.com",
  behanceUrl: "https://www.behance.com/angelica21",
  twitterUrl: "https://x.com/yourhandle", // <-- your X / Twitter profile
  instagramUrl: "https://www.instagram.com/yourhandle/",
  linkedinUrl: "https://www.linkedin.com/in/yourhandle/",
  githubUrl: "https://github.com/yourhandle",
  resumeUrl: "/resume.pdf",
};

// PNG flower assets used by the header and selected-work list.
export const flowerVariations = [
  { src: "/flowers/flower-0.png", headerSrc: "/flowers/flower-header-0.png" },
  { src: "/flowers/flower-1.png", headerSrc: "/flowers/flower-header-1.png" },
  { src: "/flowers/flower-2.png", headerSrc: "/flowers/flower-header-2.png" },
  { src: "/flowers/flower-3.png", headerSrc: "/flowers/flower-header-3.png" },
  { src: "/flowers/flower-4.png", headerSrc: "/flowers/flower-header-4.png" },
];

// ---------- EXPERIENCE ----------
// logo = local PNG logo asset
export const experience = [
  {
    company: "Rapido (Ownly)",
    current: true,
    logo: "/logos/rapido.png",
    role: "Product Designer",
    duration: "Oct'26 - Present",
    points: [
      "Conducted **on-site restaurant research** to map order management workflows and identify product opportunities."
    ],
  },
  {
    company: "Parseable",
    current: false,
    logo: "/logos/parseable.png",
    role: "Product Designer",
    duration: "Aug - Oct'26",
    points: [
      "Shaped intuitive **observability workflows** and designed interactive animations for an enterprise platform."
    ],
  },
  {
    company: "Rapsora Technologies",
    current: false,
    logo: "/logos/rapsora.png",
    role: "Freelance Product Designer",
    duration: "Jun - Jul'26",
    points: [
      "Designed end-to-end **G2C PLEDGE Portal workflows** for promoters and government departments."
    ],
  },
  {
    company: "TruDev",
    current: false,
    logo: "/logos/trudev.png",
    role: "Freelance Product Designer",
    duration: "Jun - Jul'26",
    points: [
      "Designed **end-to-end UX** for a **B2B developer assessment platform**, simplifying hiring workflows with adaptive assessments, coding evaluations, and ATS integration.",
    ],
  },
  {
    company: "Lazy Trunk",
    current: false,
    logo: "/logos/lazytrunk.png",
    role: "Visual & UI/UX Design Intern",
    duration: "Aug - Oct'25",
    points: [
      "Designed **game interfaces**, reusable UI patterns and visual assets for social party games."
    ],
  },
  {
    company: "Artizence",
    current: false,
    logo: "/logos/artizence.png",
    role: "UI/UX Designer",
    duration: "Mar - May 2025",
    points: [
      "Designed user interfaces for **AI-powered SaaS products**, refining experiences through client feedback."
    ],
  },
  {
    company: "WanderGenie LLM",
    current: false,
    logo: "/logos/wandergiene.png",
    role: "UI/UX & Graphic Designer",
    duration: "Nov'24 - Jan'25",
    points: [
      "Designed **AI-driven travel experiences** covering itinerary creation and destination discovery."
    ],
  },
  {
    company: "Point Blank",
    current: true,
    logo: "/logos/point-blank.png",
    role: "Media Team Member",
    duration: "Nov 2024 - Present",
    points: [
      "Contributed to event branding by designing posters, merchandise, and promotional graphics.",
    ],
  },
  {
    company: "Genesis",
    current: true,
    logo: "/logos/genesis.png",
    role: "Design Lead",
    duration: "Nov 2024 - Present",
    points: [
      "Led the design team, driving branding, mentoring junior designers, and collaborating on community events.",
    ],
  },
  {
    company: "Flutter Kanpur Community",
    current: false,
    logo: "/logos/flutter-kanpur.png",
    role: "Design Lead",
    duration: "Mar - Apr 2026",
    points: [
      "Led the design team, driving UI/UX and collaborating with developers and marketing on community initiatives.",
    ],
  },
];

const getExperienceRecord = (companyName) => {
  const record = experience.find((item) => item.company === companyName);
  if (!record) throw new Error(`Missing experience data for ${companyName}`);
  return record;
};

export const introCompanies = [
  { id: "rapido", name: "Rapido", ...getExperienceRecord("Rapido (Ownly)") },
  { id: "parseable", name: "Parseable", ...getExperienceRecord("Parseable") },
  { id: "rapsora", name: "Rapsora Technologies", ...getExperienceRecord("Rapsora Technologies") },
  { id: "trudev", name: "TruDev", ...getExperienceRecord("TruDev") },
  { id: "lazy-trunk", name: "Lazy Trunk", ...getExperienceRecord("Lazy Trunk") },
  { id: "artizence", name: "Artizence", ...getExperienceRecord("Artizence") },
  { id: "wandergenie", name: "WanderGenie", ...getExperienceRecord("WanderGenie LLM") },
];
// export const experience = [
//   {
//     company: "Rapido", current: true, logo: "/logos/rapido.png",
//     role: "Product designer", duration: "2026 - Present",
//     points: ["Designed **rider and captain flows** for a high-traffic mobility app."],
//   },
//   {
//     company: "Parseable", current: false, logo: "/logos/parseable.png",
//     role: "Product designer", duration: "2025",
//     points: ["Shaped **dashboards and data views** for an observability platform."],
//   },
//   {
//     company: "TruDev", current: false, logo: "/logos/trudev.png",
//     role: "Product designer", duration: "2025",
//     points: ["Designed a **project-based assessment** experience for technical hiring."],
//   },
//   {
//     company: "Rapsora", current: true, logo: "/logos/rapsora.png",
//     role: "Freelance product designer", duration: "Jun - Jul 2026",
//     points: [
//       "Designed end-to-end workflows for a **G2C PLEDGE Portal**, serving **Promoters** and **Government Departments** across the full application and approval lifecycle.",
//       "Translated **complex government policies** and stakeholder requirements into **developer-ready Figma specs.**",
//     ],
//   },
//   {
//     company: "LazyTrunk", current: false, logo: "/logos/lazytrunk.png",
//     role: "Designer", duration: "2024",
//     points: ["Created **brand and product visuals** for an early-stage startup."],
//   },
//   {
//     company: "Artizence", current: false, logo: "/logos/artizence.png",
//     role: "Designer", duration: "2024",
//     points: ["Worked on **UI design and visual identity** for client projects."],
//   },
//   {
//     company: "Wandergiene LLM", current: false, logo: "/logos/wandergiene.png",
//     role: "Designer", duration: "2024",
//     points: ["Designed **conversational interfaces** for an LLM travel product."],
//   },
//   {
//     company: "Flutter Kanpur", current: false, logo: "/logos/flutter-kanpur.png",
//     role: "Community designer", duration: "2024",
//     points: ["Designed **event branding and social graphics** for a developer community."],
//   },
//   {
//     company: "Point Blank", current: true, logo: "/logos/point-blank.png",
//     role: "Designer", duration: "2026 - Present",
//     points: ["Designing **product and marketing surfaces**."],
//   },
//   {
//     company: "Genesis", current: true, logo: "/logos/genesis.png",
//     role: "Designer", duration: "2026 - Present",
//     points: ["Designing **interfaces and prototypes**."],
//   },
// ];

// ---------- SELECTED WORK ----------
// flower = which flowerVariations number (0-4) to show as the icon
// image = cover image shown on hover (random placeholders for now)
// url = the case study page that opens on click
export const projects = [
  { title: "Zomato AI meal planner", url: "/work/zomato-meal-planner", flower: 0,
    image: "/coverimg/zomato.png", type: "image", tags: ["Figma", "Notion"] },
  { title: "Flutter Kanpur Case study", url: "/work/flutter-kanpur", flower: 1,
    image: "/coverimg/flutter_kanpur.png", type: "image", tags: ["Figma", "Illustrator"] },
  { title: "Avelia post flight booking", url: "/work/airly", flower: 2,
    image: "/coverimg/avelia.png", type: "image", tags: ["Figma", "Miro"] },
  { title: "Cache", url: "/work/trudev", flower: 3,
    image: "/coverimg/cache.png", type: "image", tags: ["Figma", "Notion"] },
  { title: "Design System", url: "/work/design-system", flower: 4,
    image: "/coverimg/zomato.png", type: "image", tags: ["Figma"] },
];

export const aboutTools = [
  "Figma",
  "Framer",
  "Miro",
  "Maze",
  "Hotjar",
  "Zeplin",
  "Notion",
  "Adobe Illustrator",
  "Photoshop",
  "LottieFiles",
  "Procreate",
  "Claude",
  "ChatGPT",
];

export const aboutHoverCompanies = [
  { id: "point-blank", ...getExperienceRecord("Point Blank") },
  { id: "genesis", ...getExperienceRecord("Genesis") },
  { id: "flutter-kanpur", ...getExperienceRecord("Flutter Kanpur Community") },
];

const getProjectUrl = (title) => {
  const project = projects.find((item) => item.title === title);
  if (!project) throw new Error(`Missing project data for ${title}`);
  return project.url;
};

export const aboutWritings = [
  { title: "Improving an observability platform through design decisions", date: "Coming soon" },
  {
    title: "Reimagining the FlutterKanpur Experience",
    date: "Jan 2025",
    href: getProjectUrl("Flutter Kanpur Case study"),
  },
  {
    title: "Rethinking the Zomato Experience",
    date: "May 2025",
    href: getProjectUrl("Zomato AI meal planner"),
  },
  { title: "Reimagining LinkedIn's Web Experience", date: "Apr 2024" },
  {
    title: "Beyond the Booking: The Avelia Experience",
    date: "May 2025",
    href: getProjectUrl("Avelia post flight booking"),
  },
];

export const aboutAwardsAndCertificates = [
  { achievement: "Winner", title: "Flutter Kanpur Design Hackathon", date: "Coming soon" },
  { achievement: "Runner-up", title: "UI/UX Competition", date: "Jan 2025" },
  { achievement: "Winner", title: "Photography Competition", date: "May 2025" },
];

export const aboutPhotos = Array.from({ length: 6 }, (_, index) => ({
  id: `photo-${index + 1}`,
  alt: `Photo placeholder ${index + 1}`,
  src: null,
}));

