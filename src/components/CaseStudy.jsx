import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { featuredProjects, profile } from "../data.js";
import Footer from "./Footer.jsx";

// A long project page: summary, numbers, then the story in sections.
// The content comes from src/caseStudies.js.

const pad = (number) => String(number).padStart(2, "0");

function rich(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

function Paragraphs({ text }) {
  return (Array.isArray(text) ? text : [text]).map((paragraph) => (
    <p className="cs-text" key={paragraph}>{rich(paragraph)}</p>
  ));
}

function Figure({ block, onZoom }) {
  return (
    <figure className="cs-figure">
      <button type="button" className="cs-zoom" onClick={() => onZoom(block)} aria-label={`Enlarge: ${block.alt}`}>
        <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
      </button>
      {block.caption && <figcaption>{block.caption}</figcaption>}
    </figure>
  );
}

function Dots({ score, tone }) {
  return (
    <span className={`cs-dots cs-dots--${tone}`} aria-label={`${score} out of 5`}>
      {[0, 1, 2, 3, 4].map((index) => <i key={index} className={index < score ? "is-on" : ""} />)}
    </span>
  );
}

function Block({ block, onZoom }) {
  switch (block.type) {
    case "heading":
      return <h3 className="cs-heading">{block.text}</h3>;
    case "text":
      return <Paragraphs text={block.text} />;
    case "quote":
      return <blockquote className="cs-quote">{block.text}</blockquote>;
    case "callout":
      return <p className="cs-callout">{rich(block.text)}</p>;
    case "image":
      return <Figure block={block} onZoom={onZoom} />;
    case "phones":
      return (
        <figure className="cs-figure">
          <div className="cs-phones">
            {block.items.map((item) => (
              <img key={item.src} src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            ))}
          </div>
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    case "list": {
      const List = block.numbered ? "ol" : "ul";
      return (
        <List className={`cs-list${block.numbered ? " cs-list--numbered" : ""}`}>
          {block.items.map((item) => <li key={item}>{rich(item)}</li>)}
        </List>
      );
    }
    case "steps":
      return (
        <ol className="cs-steps">
          {block.items.map((item, index) => (
            <li key={item.title}>
              <span className="cs-number">{pad(index + 1)}</span>
              <div>
                <h4>{item.title}</h4>
                <p>{rich(item.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "cards":
    case "problems":
      return (
        <ul className="cs-cards">
          {block.items.map((item, index) => (
            <li className="cs-card" key={item.title}>
              <span className="cs-number">{pad(index + 1)}</span>
              <h4>{item.title}</h4>
              <p>{rich(item.text)}</p>
              {item.quote && <q>{item.quote}</q>}
            </li>
          ))}
        </ul>
      );
    case "legend":
      return (
        <ul className="cs-legend">
          {block.items.map((item) => (
            <li key={item.label}><i style={{ background: item.color }} />{item.label}</li>
          ))}
        </ul>
      );
    case "ratings":
      return (
        <div className="cs-ratings" role="table" aria-label="Ratings before and after the redesign">
          <div className="cs-rating cs-rating--head" role="row">
            <span role="columnheader">what users rated</span>
            <span role="columnheader">before</span>
            <span role="columnheader">after</span>
          </div>
          {block.items.map((item) => (
            <div className="cs-rating" role="row" key={item.title}>
              <span role="cell">
                <b>{item.title}</b>
                <small>{item.text}</small>
              </span>
              <span role="cell"><em>{item.before}/5</em><Dots score={item.before} tone="before" /></span>
              <span role="cell"><em>{item.after}/5</em><Dots score={item.after} tone="after" /></span>
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

// Splits the blocks into sections, so each can be marked in the side index.
function toSections(blocks) {
  const sections = [];
  for (const block of blocks) {
    if (block.type === "section") sections.push({ ...block, blocks: [] });
    else sections.at(-1)?.blocks.push(block);
  }
  return sections;
}

function SideIndex({ sections }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const update = () => {
      let current = sections[0]?.id;
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top < window.innerHeight * 0.4) current = section.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  const go = (event, id) => {
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <nav className="cs-index" aria-label="Sections">
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className={section.id === active ? "is-active" : undefined}
          aria-current={section.id === active ? "true" : undefined}
          onClick={(event) => go(event, section.id)}
        >
          <span>{section.title}</span>
        </a>
      ))}
    </nav>
  );
}

function Zoom({ image, onClose }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div className="cs-zoom-view" role="dialog" aria-modal="true" aria-label={image.alt} onClick={onClose}>
      <img src={image.src} alt={image.alt} />
    </div>
  );
}

// Bar fixed at the top: who made it on the left, links to the files on the right.
function TopBar({ links }) {
  return (
    <div className="cs-bar">
      <a className="cs-bar-profile" href="/about">
        <span className="cs-bar-who">
          <b>{profile.name}</b>
          <small>Product Designer</small>
        </span>
      </a>
      {links?.length > 0 && (
        <nav className="cs-bar-links" aria-label="Project links">
          {links.map((link) => (link.url
            ? <a href={link.url} key={link.label} target="_blank" rel="noopener noreferrer">{link.label}</a>
            : <a key={link.label} aria-disabled="true">{link.label}</a>
          ))}
        </nav>
      )}
    </div>
  );
}

// Small tile at the bottom of the screen that leads to the next featured project.
function NextTile({ url }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Shown once the reader is past the cover, hidden again over the footer.
    const onScroll = () => {
      const nearEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 120;
      setShown(window.scrollY > 400 && !nearEnd);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const index = featuredProjects.findIndex((item) => item.url === url);
  const next = featuredProjects[(index + 1) % featuredProjects.length];
  if (!next || next.url === url) return null;

  return (
    <a className={`cs-next${shown ? " is-shown" : ""}`} href={next.url} tabIndex={shown ? undefined : -1}>
      <span className="cs-next-text">
        <small>view next project</small>
        <span>{next.featuredTitle || next.title}</span>
      </span>
      <ArrowRight size={14} weight="bold" aria-hidden="true" />
    </a>
  );
}

export default function CaseStudy({ study, url }) {
  const [zoomed, setZoomed] = useState(null);
  const sections = useMemo(() => toSections(study.blocks), [study]);

  return (
    <article className="cs">
      <TopBar links={study.links} />
      <SideIndex sections={sections} />

      <header className="project-detail-header">
        <h1>{study.title}</h1>
        <a href="/" className="project-detail-home-link">go back</a>
      </header>

      <p className="cs-lead">{rich(study.lead)}</p>

      <figure className="cs-figure cs-cover">
        <button type="button" className="cs-zoom" onClick={() => setZoomed(study.cover)} aria-label={`Enlarge: ${study.cover.alt}`}>
          <img src={study.cover.src} alt={study.cover.alt} fetchpriority="high" />
        </button>
      </figure>

      <dl className="cs-summary">
        {study.summary.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="cs-stats">
        {study.stats.map((stat) => (
          <li key={stat.label}>
            <b>{stat.value}</b>
            <span>{stat.label}</span>
          </li>
        ))}
      </ul>

      {sections.map((section) => (
        <section className="cs-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-title`}>
          <h2 id={`${section.id}-title`}>{section.title}</h2>
          {section.blocks.map((block, blockIndex) => (
            <Block block={block} onZoom={setZoomed} key={blockIndex} />
          ))}
        </section>
      ))}

      <NextTile url={url} />
      <Footer />

      {zoomed && <Zoom image={zoomed} onClose={() => setZoomed(null)} />}
    </article>
  );
}
