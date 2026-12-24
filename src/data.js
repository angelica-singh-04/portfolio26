// ============================================================
// ALL YOUR CONTENT LIVES HERE. Edit text, links and dates freely.
// In descriptions, wrap words in **double stars** to make them bold.
// ============================================================

export const profile = {
  name: "Angelica Singh",
  email: "angelicasingh2004@gmail.com",
  mediumUrl: "https://medium.com/@angelica21",
  behanceUrl: "https://www.behance.com/angelica21",
  twitterUrl: "https://x.com/angexis0",
  linkedinUrl: "https://www.linkedin.com/in/angelica21/",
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
    image: "/coverimg/rapido.png",
    imageDark: "/coverimg/rapido-dark.webp",
    role: "Product Designer",
    duration: "October 2026 – Present",
    points: [
      "Conducted **on-site restaurant research** to map order management workflows and identify product opportunities."
    ],
  },
  {
    company: "Parseable",
    current: false,
    logo: "/logos/parseable.png",
    image: "/coverimg/parseable.png",
    imageDark: "/coverimg/parseable-dark.webp",
    website: "www.parseable.com",
    role: "Product Designer",
    duration: "August – October 2026",
    points: [
      "Shaped intuitive **observability workflows** and designed interactive animations for an enterprise platform."
    ],
  },
  {
    company: "Rapsora Technologies",
    current: false,
    logo: "/logos/rapsora.png",
    image: "/coverimg/rapsora.png",
    imageDark: "/coverimg/rapsora-dark.webp",
    role: "Freelance Product Designer",
    duration: "June – July 2026",
    points: [
      "Designed end-to-end **G2C PLEDGE Portal workflows** for promoters and government departments."
    ],
  },
  {
    company: "TruDev",
    current: false,
    logo: "/logos/trudev-logo.png",
    image: "/coverimg/trudev-cover.webp",
    website: "www.trudev.io",
    role: "Freelance Product Designer",
    duration: "June – July 2026",
    points: [
      "Designed **end-to-end UX** for a **B2B developer assessment platform**, simplifying hiring workflows with adaptive assessments, coding evaluations, and ATS integration.",
    ],
  },
  {
    company: "Lazy Trunk",
    current: false,
    logo: "/logos/lazytrunk.png",
    image: "/coverimg/lazytrunk.png",
    imageDark: "/coverimg/lazytrunk-dark.webp",
    role: "Visual & UI/UX Design Intern",
    duration: "August – October 2025",
    points: [
      "Designed **game interfaces**, reusable UI patterns and visual assets for social party games."
    ],
  },
  {
    company: "Artizence",
    current: false,
    logo: "/logos/artizence.png",
    image: "/coverimg/artizence.png",
    imageDark: "/coverimg/artizence-dark.webp",
    role: "UI/UX Designer",
    duration: "March – May 2025",
    points: [
      "Designed user interfaces for **AI-powered SaaS products**, refining experiences through client feedback."
    ],
  },
  {
    company: "WanderGenie LLM",
    current: false,
    logo: "/logos/wandergiene.png",
    image: "/coverimg/wandergiene.png",
    imageDark: "/coverimg/wandergiene-dark.webp",
    role: "UI/UX & Graphic Designer",
    duration: "November 2024 – January 2025",
    points: [
      "Designed **AI-driven travel experiences** covering itinerary creation and destination discovery."
    ],
  },
  {
    company: "Point Blank",
    current: true,
    logo: "/logos/point-blank.png",
    image: "/coverimg/pointblank.png",
    imageDark: "/coverimg/pointblank-dark.webp",
    role: "Media Team Member",
    duration: "November 2024 – Present",
    points: [
      "Contributed to event branding by designing posters, merchandise, and promotional graphics.",
    ],
  },
  {
    company: "Genesis",
    current: true,
    logo: "/logos/genesis.png",
    image: "/coverimg/genesis.png",
    imageDark: "/coverimg/genesis-dark.webp",
    role: "Design Lead",
    duration: "November 2024 – Present",
    points: [
      "Led the design team, driving branding, mentoring junior designers, and collaborating on community events.",
    ],
  },
  {
    company: "Flutter Kanpur Community",
    current: false,
    logo: "/logos/flutter-kanpur.png",
    image: "/coverimg/flutterkanpur.png",
    imageDark: "/coverimg/flutterkanpur-dark.webp",
    role: "Design Lead",
    duration: "March – April 2026",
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
export const projects = [
  { title: "Zomato AI meal planner", url: "/work/zomato-meal-planner", flower: 0,
    image: "/coverimg/project_zomato (2).png", type: "image", aspectRatio: "3 / 2", tags: ["Figma", "Notion"] },
  { title: "Flutter Kanpur Case study", url: "/work/flutter-kanpur", flower: 1,
    image: "/coverimg/flutter_kanpur.png", type: "image", aspectRatio: "3 / 2", tags: ["Figma", "Illustrator"] },
  { title: "Avelia post flight booking", url: "/work/airly", flower: 2,
    image: "/coverimg/avelia.png", type: "image", aspectRatio: "3 / 2", tags: ["Figma", "Miro"],
    detailTitle: "Avelia",
    role: "solo product designer", duration: "2 months (2026)", projectType: "independent concept project",
    coverImage: "/project-details/avelia/avelia-showcase.mp4",
    description: "This App is designed to make the airport experience easier to navigate. It brings **flight updates, baggage tracking, missed-flight assistance, airport navigation, and passenger support** into one place.",
    caption: "",
    overview: "**Delays, missed flights, and baggage issues** often leave passengers unsure of what to do next. Through **user research and journey mapping**, I identified these gaps and designed Avelia.",
    links: [
      { label: "read on medium", url: "https://medium.com/@angelica21/avelia-the-post-booking-airport-experience-deeb0832d3cb" },
      { label: "visit on behance", url: "https://www.behance.net/gallery/249004493/AVELIA-The-Post-Booking-Airport-Experience" },
      { label: "visit figma", url: "https://www.figma.com/design/CKvtoaXG7MfXduhF44QxOa/Untitled?node-id=10-1359&t=XBbovMzNzmq4wbvt-0" },
    ],
    figmaDesigns: [
      { src: "/project-details/avelia/square-1.png", alt: "Avelia square design preview", shape: "square" },
      { src: "/project-details/avelia/square-2.png", alt: "Avelia square design preview", shape: "square" },
      { src: "/project-details/avelia/landscape.png", alt: "Avelia landscape design preview", shape: "landscape" },
      { src: "/project-details/avelia/portrait-1.png", alt: "Avelia portrait design preview", shape: "portrait" },
      { src: "/project-details/avelia/portrait-2.png", alt: "Avelia portrait design preview", shape: "portrait" },
    ] },
  { title: "Cache", url: "/work/trudev", flower: 3,
    image: "/coverimg/cache.png", featuredImage: "/coverimg/zomato-placeholder-1.png",
    type: "image", aspectRatio: "3 / 2", tags: ["Figma", "Notion"] },
  { title: "Design System", url: "/work/design-system", flower: 4,
    image: "/coverimg/zomato.png", type: "image", aspectRatio: "3 / 2", tags: ["Figma"] },
  {
    title: "Cat Diwali Illustrations",
    url: "/work/cat-diwali-illustrations",
    detailTitle: "Cat Diwali Illustrations",
    image: "/project-details/cat-diwali/diwali-showcase.mp4",
    coverImage: "/project-details/cat-diwali/diwali-showcase.mp4",
    type: "video",
    aspectRatio: "1 / 1",
    coverAspectRatio: "1 / 1",
    categories: ["Illustrations"],
    tags: ["Illustrations"],
    projectType: "illustration series",
    designsTitle: "illustrations",
    description: "A personal illustration series capturing Diwali celebrations through the eyes of a curious little black cat.",
    caption: "",
    overview: "I wanted the illustrations to feel like a collection of playful editorial cartoons rather than traditional festive artwork.",
    links: [
      { label: "view on behance", url: "https://www.behance.net/gallery/258740855/Diwali-Illustrations-A-Cats-Festive-Adventures" },
    ],
    figmaDesigns: [
      { src: "/project-details/cat-diwali/square-1.png", alt: "Cat Diwali illustration project overview", shape: "square" },
      { src: "/project-details/cat-diwali/square-2.png", alt: "Cat Diwali square artwork", shape: "square" },
      { src: "/project-details/cat-diwali/portrait-1.png", alt: "Cat Diwali portrait illustration", shape: "portrait" },
      { src: "/project-details/cat-diwali/portrait-2.png", alt: "Cat Diwali portrait illustration", shape: "portrait" },
    ],
  },
];

export const workGallerySamples = [
  { id: "gallery-app-showcase", image: "/coverimg/app_showcase_9x16.mp4", type: "video", aspectRatio: "2 / 3", categories: ["Illustrations", "Experiments"] },
  { id: "gallery-app-showcase", image: "/coverimg/app_showcase_9x16.mp4", type: "video", aspectRatio: "2 / 3", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-1", image: "/coverimg/rapsora.png", aspectRatio: "2 / 3", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-2", image: "/coverimg/lazytrunk.png", aspectRatio: "1 / 1", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-3", image: "/coverimg/artizence.png", aspectRatio: "3 / 2", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-4", image: "/coverimg/wandergiene.png", aspectRatio: "2 / 3", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-5", image: "/coverimg/pointblank.png", aspectRatio: "1 / 1", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-6", image: "/coverimg/genesis.png", aspectRatio: "3 / 2", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-7", image: "/coverimg/flutterkanpur.png", aspectRatio: "2 / 3", categories: ["Illustrations", "Experiments"] },
  // { id: "gallery-sample-8", image: "/coverimg/rapido.png", aspectRatio: "1 / 1", categories: ["Illustrations", "Experiments", "UI/UX"] },
  // { id: "gallery-sample-9", image: "/coverimg/rapidoo.png", aspectRatio: "3 / 2", categories: ["UI/UX"] },
];

const projectByUrl = (url) => {
  const project = projects.find((item) => item.url === url);
  if (!project) throw new Error(`Missing project data for ${url}`);
  return project;
};

// featuredSizes = sharp, pre-resized copies of featuredImage (480 to 800px wide).
// If you swap a featuredImage, delete its featuredSizes line so the new image shows.
// The ...Dark pair is the same thing for dark mode; without it the normal cover is used.
export const featuredProjects = [
  {
    ...projectByUrl("/work/flutter-kanpur"),
    featuredTitle: "Flutter Kanpur App Revamp",
    featuredImage: "/coverimg/featured_flutter_kanpur.png",
    featuredSizes: "/coverimg/featured/flutter_kanpur",
    featuredImageDark: "/coverimg/featured_flutter_kanpur_dark.webp",
    featuredSizesDark: "/coverimg/featured/flutter_kanpur_dark",
  },
  {
    ...projectByUrl("/work/design-system"),
    featuredTitle: "Design System & Component Library",
    featuredImage: "/coverimg/featured_design_components.webp",
    featuredSizes: "/coverimg/featured/design_components",
    featuredImageDark: "/coverimg/featured_design_components_dark.webp",
    featuredSizesDark: "/coverimg/featured/design_components_dark",
  },
  {
    ...projectByUrl("/work/zomato-meal-planner"),
    featuredTitle: "Zomato AI Meal Planner",
    featuredImage: "/coverimg/featured_zomato.png",
    featuredSizes: "/coverimg/featured/zomato",
    featuredImageDark: "/coverimg/featured_zomato_dark.webp",
    featuredSizesDark: "/coverimg/featured/zomato_dark",
  },
  {
    ...projectByUrl("/work/airly"),
    featuredTitle: "Avelia Post-Booking Experience",
    featuredImage: "/coverimg/featured_avelia.png",
    featuredSizes: "/coverimg/featured/avelia",
    featuredImageDark: "/coverimg/featured_avelia_dark.webp",
    featuredSizesDark: "/coverimg/featured/avelia_dark",
  },
  {
    ...projectByUrl("/work/trudev"),
    featuredTitle: "Cache Mobile App Experience",
    featuredImage: "/coverimg/featured_cache.png",
    featuredSizes: "/coverimg/featured/cache",
    featuredImageDark: "/coverimg/featured_cache_dark.png",
    featuredSizesDark: "/coverimg/featured/cache_dark",
  },
];

// A thin line separates the groups. Icons are in public/tool-tiles.
export const aboutToolGroups = [
  {
    category: "Product design and research",
    tools: [
      { name: "Figma", icon: "figma.svg" },
      { name: "Framer", icon: "framer.svg" },
      { name: "Paper", icon: "paper.svg" },
      { name: "Balsamiq", icon: "balsamiq.svg" },
      { name: "Miro", icon: "miro.svg" },
      { name: "Maze", icon: "maze.svg" },
      { name: "Hotjar", icon: "hotjar.svg" },
      { name: "Zeplin", icon: "zeplin.svg" },
      { name: "Notion", icon: "notion.svg" },
    ],
  },
  {
    category: "Visual design",
    tools: [
      { name: "Adobe Illustrator", icon: "illustrator.svg" },
      { name: "Photoshop", icon: "photoshop.svg" },
      { name: "LottieFiles", icon: "lottiefiles.svg" },
      { name: "Procreate", icon: "procreate.jpg" },
    ],
  },
  {
    category: "AI",
    tools: [
      { name: "Claude", icon: "claude.svg" },
      { name: "ChatGPT", icon: "chatgpt.svg" },
    ],
  },
];

// The experience list on the about page. Logos come from the experience entries above;
// the hover cards on the home page keep their own shorter text.
export const aboutExperience = [
  {
    company: "Rapido (Ownly)",
    logo: getExperienceRecord("Rapido (Ownly)").logo,
    role: "Product Designer",
    period: getExperienceRecord("Rapido (Ownly)").duration,
    summary: "Conducted on-site UX research and contextual inquiry across restaurants, studying order workflows end to end and turning the findings into workflow insights and actionable design recommendations.",
  },
  {
    company: "Parseable",
    logo: getExperienceRecord("Parseable").logo,
    website: getExperienceRecord("Parseable").website,
    role: "Product Designer",
    period: getExperienceRecord("Parseable").duration,
    summary: "Designed product interfaces, information architectures and interactive coded animations that make complex observability concepts intuitive, and improved B2B product experiences by refining interfaces around user workflows.",
  },
  {
    company: "Rapsora Technologies",
    logo: getExperienceRecord("Rapsora Technologies").logo,
    role: "Freelance Product Designer",
    period: getExperienceRecord("Rapsora Technologies").duration,
    summary: "Designed end-to-end workflows for a G2C PLEDGE Portal serving promoters and government departments, translating complex government policies into developer-ready Figma specs.",
  },
  {
    company: "TruDev",
    logo: getExperienceRecord("TruDev").logo,
    website: getExperienceRecord("TruDev").website,
    role: "Freelance Product Designer",
    period: getExperienceRecord("TruDev").duration,
    summary: "Designed end-to-end UX for a B2B developer assessment platform, simplifying hiring workflows with adaptive assessments, coding evaluations and ATS integration.",
  },
  {
    company: "Lazy Trunk",
    logo: getExperienceRecord("Lazy Trunk").logo,
    role: "Visual and UI/UX Design Intern",
    period: getExperienceRecord("Lazy Trunk").duration,
    summary: "Designed interfaces and visual assets across multiple social party game apps, creating reusable UI patterns, gaming assets and game-specific experiences.",
  },
  {
    company: "Artizence",
    logo: getExperienceRecord("Artizence").logo,
    role: "UI/UX Designer",
    period: getExperienceRecord("Artizence").duration,
    summary: "Designed interfaces for AI-powered SaaS products, translating requirements into intuitive user experiences and refining designs through client feedback.",
  },
  {
    company: "WanderGenie LLM",
    logo: getExperienceRecord("WanderGenie LLM").logo,
    role: "UI/UX & Graphic Designer",
    period: getExperienceRecord("WanderGenie LLM").duration,
    summary: "Designed AI-powered travel planning experiences by mapping user journeys and translating product requirements into intuitive itinerary creation, destination discovery and AI interaction flows.",
  },
];

export const aboutHoverCompanies = [
  { id: "point-blank", ...getExperienceRecord("Point Blank") },
  { id: "genesis", ...getExperienceRecord("Genesis") },
  { id: "flutter-kanpur", ...getExperienceRecord("Flutter Kanpur Community") },
];

export const writingEntries = [
  {
    id: "zomato-meal-planning",
    title: "What Should I Eat Today? Exploring AI-Powered Meal Planning with\u00a0Zomato", // \u00a0 keeps "with Zomato" together on the second line
    date: "23 May, 2026",
    dateTime: "2026-05-23",
    href: "https://medium.com/@angelica21/a-zomato-ux-case-study-90d226896d99?postPublishedType=repub",
    thumbnail: "/coverimg/writing_zomato.png",
  },
  {
    id: "linkedin-redesign",
    title: "LinkedIn Reimagined: A UI/UX Case Study on Website Redesign!",
    date: "8 April, 2025",
    dateTime: "2025-04-08",
    href: "https://medium.com/@angelica21/linkedin-reimagined-a-ui-ux-case-study-on-website-redesign-8ab2509e1964",
    thumbnail: "/coverimg/writing_linkedin.png",
  },
  {
    id: "avelia-post-booking",
    title: "Rethinking the Post-Booking Airport Experience",
    date: "7 May, 2026",
    dateTime: "2026-05-07",
    href: "https://medium.com/@angelica21/avelia-the-post-booking-airport-experience-deeb0832d3cb",
    thumbnail: "/coverimg/writing_avelia.png",
  },
  {
    id: "flutter-kanpur-community",
    title: "Reimagining the Flutter Kanpur Community Experience",
    date: "17 January, 2026",
    dateTime: "2026-01-17",
    href: "https://medium.com/@angelica21/ui-ux-case-study-the-flutterkanpur-app-revamp-f801c97d36d7",
    thumbnail: "/coverimg/writing_flutterkanpur.png",
  },
  {
    // Coming soon: add `href` and `dateTime` (and a real date) once it is published.
    id: "open-source-observability",
    title: "Shipping the Front Door for an Open-Source Observability Platform",
    date: "coming soon",
    thumbnail: "/coverimg/writing_observability.png",
  },
];

// ---------- TESTIMONIALS ----------
// Cards without a `quote` show "Testimonial coming soon."
// Optional photo: avatar: "/path/to/photo.png". Quotes over 280 characters get a "read more" link.
export const testimonials = [
  {
    name: "Hariom Vishwakarma",
    role: "Co-organiser, Flutter Kanpur",
    avatar: "/testimonials/hariom-vishwakarma.png",
    quote: "Working with her has been a great experience. She has a strong eye for detail and consistently delivers clean, modern, and user-focused designs. She contributed significantly to the Flutter Kanpur platform by designing intuitive and visually appealing interfaces, and I've also had the opportunity to see her work across several other projects, where she maintained the same high standard of quality. I would highly recommend her to anyone looking for a talented UI/UX designer.",
  },
  {
    name: "Akhil Mulagada",
    role: "Founder, TruDev",
    avatar: "/testimonials/akhil-mulagada.png",
    quote: "Working with her on Trudev was a great experience. She was responsive, professional, and genuinely cared about delivering the best result. What stood out most was how open she was to feedback. she patiently worked through every revision until we were completely happy. She also shared multiple design variations, giving us great options to choose from. Highly recommend her to anyone looking for a skilled and collaborative designer.",
  },
  {
    name: "Suyash Kumar Dewangan",
    role: "CEO, Perseverance Enterprise",
    avatar: "/testimonials/perseverance-enterprise.png",
    avatarColor: "#111e36", // fills the circle around the logo
    quote: "Angelica worked with us as a UI/UX and Graphics Intern and supported us with interface design, visual assets, and design refinements for our product and marketing requirements. She was sincere, responsive, and open to feedback throughout the internship. Her work showed creativity, attention to detail, and a willingness to improve through each iteration. We appreciate her contribution and wish her the best for her future opportunities.",
  },
  {
    name: "Vipin Yadav",
    role: "Founder, Rapsora Technologies Pvt. Ltd.",
    avatar: "/testimonials/vipin-yadav.png",
    quote: "I had a great experience working with Angelica on a recent project. Despite being early in her UI/UX career, she has a strong understanding of modern design principles and quickly understands project requirements. For our government-sector project, she delivered clean, modern, and user-friendly designs that met industry standards. She was responsive, detail-oriented, open to feedback, and committed to delivering quality work. I would confidently recommend her to anyone looking for a UI/UX person",
  },
];

export const aboutAwardsAndCertificates = [
  {
    achievement: "Winner",
    by: "Flutter Kanpur",
    title: "Website for a student learning community.",
    date: "March 2025",
    image: "/awards/flutter-kanpur.webp",
    imageAlt: "Angelica receiving a gift from the Flutter Kanpur team",
  },
  {
    achievement: "Runner-up",
    by: "CSD Department",
    title: "Challenge Campus collaboration app.",
    date: "October 2024",
    image: "/awards/ignite-certificate.webp",
    imageAlt: "Ignite 2.0 certificate of appreciation",
  },
  {
    achievement: "Winner",
    by: "Photography",
    title: "Rainy greens across our campus.",
    date: "April 2024",
    image: "/awards/photography-winner.webp",
    imageAlt: "Pixel's winner announcement for Angelica",
  },
];

