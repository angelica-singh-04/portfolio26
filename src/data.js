// ============================================================
// ALL YOUR CONTENT LIVES HERE. Edit text, links and dates freely.
// In descriptions, wrap words in **double stars** to make them bold.
// ============================================================

export const profile = {
  name: "Angelica Singh",
  email: "hello@example.com",        // <-- your email
  twitterUrl: "https://x.com/yourhandle", // <-- your X / Twitter profile
  instagramUrl: "https://www.instagram.com/yourhandle/",
  linkedinUrl: "https://www.linkedin.com/in/yourhandle/",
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
    duration: "Oct 2026 - Present",
    points: [
      "Conducted **on-site UX research** and contextual inquiry across restaurant environments, observing end-to-end order management workflows, staff interactions, and online/offline operations to identify user pain points.",
      "Synthesized field research findings into **workflow insights**, identified usability gaps and product opportunities, and translated them into actionable design recommendations.",
    ],
  },
  {
    company: "Parseable",
    current: false,
    logo: "/logos/parseable.png",
    role: "Product Designer",
    duration: "Aug - Oct 2026",
    points: [
      "Designed **product interfaces, information architectures, and interactive coded animations**, translating complex observability concepts into intuitive experiences while collaborating with engineering and marketing teams.",
      "Worked on improving **B2B product experiences** by understanding user workflows, identifying usability challenges, and refining interface designs.",
    ],
  },
  {
    company: "Rapsora Technologies",
    current: false,
    logo: "/logos/rapsora.png",
    role: "Freelance Product Designer",
    duration: "Jun - Jul 2026",
    points: [
      "Designed end-to-end workflows for a **G2C PLEDGE Portal**, serving **Promoters** and **Government Departments** across the full application and approval lifecycle.",
      "Translated **complex government policies** and stakeholder requirements into **developer-ready Figma specs**.",
    ],
  },
  {
    company: "TruDev",
    current: false,
    logo: "/logos/trudev.png",
    role: "Freelance Product Designer",
    duration: "Jun - Jul 2026",
    points: [
      "Designed **end-to-end UX** for a **B2B developer assessment platform**, simplifying hiring workflows with adaptive assessments, coding evaluations, and ATS integration.",
    ],
  },
  {
    company: "Lazy Trunk",
    current: false,
    logo: "/logos/lazytrunk.png",
    role: "Visual and UI/UX Design Intern",
    duration: "Aug - Oct 2025",
    points: [
      "Designed interfaces and visual assets across multiple social party game apps by designing **reusable UI patterns, gaming assets, and game-specific experiences**.",
    ],
  },
  {
    company: "Artizence",
    current: false,
    logo: "/logos/artizence.png",
    role: "UI/UX Designer",
    duration: "Mar - May 2025",
    points: [
      "Designed interfaces for **AI-powered SaaS products**, translating requirements into intuitive user experiences and refining designs through client feedback.",
    ],
  },
  {
    company: "WanderGenie LLM",
    current: false,
    logo: "/logos/wandergiene.png",
    role: "UI/UX & Graphic Designer",
    duration: "Nov 2024 - Jan 2025",
    points: [
      "Designed **AI-powered travel planning experiences** by mapping user journeys and translating product requirements into intuitive itinerary creation, destination discovery, and AI interaction flows.",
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

