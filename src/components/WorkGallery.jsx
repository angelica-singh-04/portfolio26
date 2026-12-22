import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { featuredProjects } from "../data.js";
import { caseStudies } from "../caseStudies.js";
import { artGalleries } from "../gallery.js";
import ArtLightbox from "./ArtLightbox.jsx";

// Case studies first, then a mix of the artwork so neighbouring cards differ.
// These case studies already have a video card, so their still cover is left out.
const coversShownAsVideo = new Set(["/work/flutter-kanpur", "/work/airly", "/work/zomato-meal-planner", "/work/trudev"]);
const caseStudyItems = featuredProjects.filter((project) => !coversShownAsVideo.has(project.url)).map((project) => ({
  id: project.url,
  kind: "case study",
  filter: "case studies",
  title: project.featuredTitle,
  src: caseStudies[project.url]?.cover.src || project.featuredImage,
  shape: "landscape",
  href: project.url,
}));

const artGroups = [
  { gallery: artGalleries.illustrations, kind: "illustration", filter: "illustrations" },
  { gallery: artGalleries.paintings, kind: "painting", filter: "paintings" },
  { gallery: artGalleries.photographs, kind: "photograph", filter: "photographs" },
  { gallery: artGalleries.sketches, kind: "sketch", filter: "sketches" },
];
// Pieces left out of this page (they still show on the About page). Use the caption,
// which is the file name without its number.
const hiddenHere = new Set([
  "Desk corner with lilies",
  "Ixora in bloom",
  "Christmas village",
  "Folk art cat",
  "Nine goddesses",
  "Spill the Diwali chaos",
  "Harry Potter",
  "Cat",
  "Little blue bird",
  "Saraswati",
]);
const artLists = artGroups.map(({ gallery: full, kind, filter }) => {
  // The viewer only moves between the pieces shown here.
  const gallery = { ...full, images: full.images.filter((image) => !hiddenHere.has(image.caption)) };
  return gallery.images.map((image, index) => ({
    id: `${filter}-${index}`,
    kind,
    filter,
    title: image.caption || gallery.title,
    src: image.src,
    gallery,
    index,
  }));
});
// Take one from each group in turn: illustration, painting, photo, sketch, ...
const artItems = [];
for (let round = 0; artLists.some((list) => round < list.length); round += 1) {
  artLists.forEach((list) => { if (list[round]) artItems.push(list[round]); });
}

// Looping videos. They only play while on screen.
const videoItems = [
  {
    id: "zomato-showcase",
    filter: "case studies",
    title: "Zomato AI meal planner showcase",
    video: "/project-details/zomato/meal-planner-fafafa.mp4",
    href: "/work/zomato-meal-planner",
    shape: "square",
  },
  {
    id: "cache-showcase",
    filter: "case studies",
    title: "Cache app showcase",
    video: "/project-details/cache/cache-showcase.mp4",
    href: "/work/trudev",
    shape: "landscape",
  },
  {
    id: "cocoon-logo",
    filter: "experiments",
    title: "Cocoon logo animation",
    video: "/experiments/videos/cocoon-logo.mp4",
    shape: "square",
  },
  {
    id: "camera-video",
    filter: "experiments",
    title: "Sony camera exploded view video",
    video: "/experiments/videos/camera_exploded_spaced.mp4",
    shape: "portrait",
  },
  {
    id: "app-showcase",
    filter: "case studies",
    title: "Flutter Kanpur app showcase",
    href: "/work/flutter-kanpur",
    video: "/coverimg/app_showcase_9x16_fafafa.mp4",
    shape: "portrait",
  },
  {
    id: "diwali-showcase",
    filter: "illustrations",
    title: "Cat Diwali illustrations",
    video: "/project-details/cat-diwali/diwali-showcase.mp4",
    href: "/work/cat-diwali-illustrations",
    shape: "square",
  },
];

// Extra stills from case studies.
const extraDesignItems = [
  {
    id: "avelia-brand",
    filter: "case studies",
    title: "Avelia brand cards",
    src: "/project-details/avelia/brand-cards.webp",
    href: "/work/airly",
    shape: "landscape",
  },
];

const items = [...videoItems, ...extraDesignItems, ...caseStudyItems, ...artItems];

// The order of "All", read left to right, row by row (each tab keeps it too).
// The videos are spread out, about one in every five cards, so they never bunch up. Priority within each kind:
//   UI/UX: Flutter Kanpur, Cache, Avelia, Zomato, then Design System
//   Illustrations: Third eye, Grandmother at a cafe table, Woman with flowers,
//                  Palace doorway, Rooftop party
//   Sketches: Dragon and pagoda, Dancer, then Bird on a skull
//   Photos: Evening aarti, Palace courtyard, Roses in a glass vase,
//           Leaves after rain, Flower seller and child
// Pieces are named by their caption (the file name without its number), their
// id for videos, or their address for case studies. Anything not listed here is
// added at the end. Every card keeps its own image's shape.
const ALL_ORDER = [
  // Four per row on desktop. Every row mixes portrait cards with a landscape or
  // square one, and the wide cards move along so each column gets three of them.
  "app-showcase", "Third eye", "Grandmother at a cafe table", "Evening aarti",
  "Dragon and pagoda", "cache-showcase", "Woman with flowers", "Palace courtyard",
  "Woman in a patterned headwrap", "Dancer", "Luffy", "Palace doorway",
  "Roses in a glass vase", "Rooftop party", "Leaves after rain", "zomato-showcase",
  "Flower seller and child", "cocoon-logo", "Three faces", "/work/design-system",
  "camera-video", "Shiva, Parvati, Ganesha and Nandi", "Bird on a skull", "Kathakali",
  "Boat in a Van Gogh sea", "Koi fish", "diwali-showcase", "Musicians",
  "Wood yard", "avelia-brand", "Rose bouquets", "Woman with a braid",
  "Fire", "Auto under the banyan tree",
];
// Wide pieces, so their cards start at the right shape before the image loads.
const WIDE_ART = new Set([
  "Shiva, Parvati, Ganesha and Nandi", "Woman in a patterned headwrap", "Flower seller and child",
  "Wood yard", "Rose bouquets", "Grandmother at a cafe table",
]);
const byName = new Map(items.map((item) => [item.video || item.id === "avelia-brand" ? item.id : item.href || item.title, item]));
const laidOut = ALL_ORDER.map((name) => byName.get(name)).filter(Boolean)
  .map((item) => ({ ...item, shape: item.shape || (WIDE_ART.has(item.title) ? "landscape" : "portrait") }));
const mixedItems = [...laidOut, ...items.filter((item) => !laidOut.some((placed) => placed.id === item.id))];
// The tabs group the kinds of work: Design is UI/UX and experiments, Art is
// illustrations, paintings and sketches, and Photography is photos.
const tabs = [
  { name: "all", label: "All", kinds: null },
  { name: "design", label: "Design", kinds: ["case studies", "experiments"] },
  { name: "art", label: "Art", kinds: ["illustrations", "paintings", "sketches"] },
  { name: "photography", label: "Photography", kinds: ["photographs"] },
];
// Each tab keeps the All order, so the rows still mix shapes.
const tabItems = Object.fromEntries(tabs.map((tab) => [
  tab.name,
  tab.kinds ? mixedItems.filter((item) => tab.kinds.includes(item.filter)) : mixedItems,
]));

// Every card is one of three shapes: landscape 3:2, square 1:1 or portrait 2:3.
// The image picks the closest one once it loads and is cropped to fill it.
const SHAPES = [["landscape", 3 / 2], ["square", 1], ["portrait", 2 / 3]];
const closestShape = (ratio) => SHAPES.reduce((best, shape) =>
  (Math.abs(Math.log(ratio / shape[1])) < Math.abs(Math.log(ratio / best[1])) ? shape : best))[0];

// Plays only while the card is on screen, so videos further down don't all
// download and run at once.
function LoopingVideo({ src }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { rootMargin: "200px" });
    watcher.observe(video);
    return () => watcher.disconnect();
  }, []);
  return <video ref={ref} src={src} muted loop playsInline preload="none" aria-hidden="true" />;
}

function Card({ item, onOpen, order = 0 }) {
  // Most pieces are portrait, so that is the guess until the image says otherwise.
  const [shape, setShape] = useState(item.shape || "portrait");
  const measure = (image) => {
    if (image?.naturalWidth) setShape(closestShape(image.naturalWidth / image.naturalHeight));
  };
  const inner = (
    <span className="work-gallery-visual" data-shape={shape}>
      {item.video ? (
        <LoopingVideo src={item.video} />
      ) : (
        <img
          src={item.src}
          alt=""
          loading="lazy"
          decoding="async"
          ref={(image) => { if (image?.complete) measure(image); }}
          onLoad={(event) => measure(event.currentTarget)}
        />
      )}
    </span>
  );
  return item.href ? (
    <a
      className="work-gallery-card"
      style={{ "--order": order }}
      href={item.href}
      aria-label={item.title}
    >
      {inner}
    </a>
  ) : item.video ? (
    <div className="work-gallery-card" style={{ "--order": order }} role="img" aria-label={item.title}>{inner}</div>
  ) : (
    <button className="work-gallery-card" style={{ "--order": order }} type="button" onClick={() => onOpen(item)} aria-label={`Open ${item.title}`}>
      {inner}
    </button>
  );
}

// Three columns, or two on phones.
const PHONE = "(max-width: 640px)";
function useColumnCount() {
  const [count, setCount] = useState(() => (window.matchMedia(PHONE).matches ? 3 : 4));
  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setCount(query.matches ? 3 : 4);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return count;
}

// How long the old cards take to fade out before the new tab's cards come in.
const FADE_OUT_MS = 200;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function WorkGallery() {
  const [filter, setFilter] = useState("all"); // the selected tab
  const [shown, setShown] = useState("all"); // the tab whose cards are on screen
  const [leaving, setLeaving] = useState(false);
  const fadeTimer = useRef(0);
  const tabsRef = useRef(null);
  const [pillReady, setPillReady] = useState(false);
  const columns = useColumnCount();
  const [open, setOpen] = useState(null); // { gallery, index }
  const visible = tabItems[shown];

  // The white pill slides under the selected tab instead of jumping to it.
  useLayoutEffect(() => {
    const nav = tabsRef.current;
    const place = () => {
      const active = nav?.querySelector(".is-active");
      if (!active) return;
      nav.style.setProperty("--pill-x", `${active.offsetLeft}px`);
      nav.style.setProperty("--pill-w", `${active.offsetWidth}px`);
    };
    place();
    // Tabs change width when the font finishes loading or the window resizes.
    const watcher = new ResizeObserver(place);
    [...nav.children].forEach((tab) => watcher.observe(tab));
    return () => watcher.disconnect();
  }, [filter, columns]);
  // Only animate the pill after it has been placed once, so it doesn't fly in on load.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPillReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => () => clearTimeout(fadeTimer.current), []);

  const choose = (name) => {
    if (name === filter) return;
    setFilter(name);
    clearTimeout(fadeTimer.current);
    if (reducedMotion()) { setShown(name); return; }
    setLeaving(true);
    fadeTimer.current = setTimeout(() => {
      setShown(name);
      setLeaving(false);
    }, FADE_OUT_MS);
  };

  return (
    <div className="work-gallery-content">
      <header className="work-gallery-header">
        <h1 className="visually-hidden">Work</h1>
        <nav className={`work-gallery-tabs${pillReady ? " is-ready" : ""}`} aria-label="Filter work" ref={tabsRef}>
          {tabs.map(({ name, label }) => (
            <button
              type="button"
              key={name}
              className={`work-gallery-tab${filter === name ? " is-active" : ""}`}
              aria-pressed={filter === name}
              onClick={() => choose(name)}
            >
              <span>{label}</span>
              <span className="work-gallery-tab-count">{String(tabItems[name].length).padStart(2, "0")}</span>
            </button>
          ))}
        </nav>
        <a className="work-gallery-home-link" href="/">go home</a>
      </header>

      {/* Cards go into the columns in turn, so the order reads across, like a row.
          Switching tabs fades the old cards out, then key restarts the fade-in. */}
      <div className={`work-gallery-grid${leaving ? " is-leaving" : ""}`} key={shown}>
        {Array.from({ length: columns }, (_, column) => (
          <div className="work-gallery-column" key={column}>
            {visible.map((item, index) => [item, index]).filter(([, index]) => index % columns === column).map(([item, index]) => (
              <Card item={item} key={item.id} order={Math.floor(index / columns)} onOpen={(art) => setOpen({ gallery: art.gallery, index: art.index })} />
            ))}
          </div>
        ))}
      </div>

      {open && <ArtLightbox variant="minimal" gallery={open.gallery} startIndex={open.index} onClose={() => setOpen(null)} />}
    </div>
  );
}
