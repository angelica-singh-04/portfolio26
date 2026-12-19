import { ProjectDetailFooter } from "./Footer.jsx";
import { featuredProjects } from "../data.js";

const placeholderDescription =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.";
const placeholderCaption = "Lorem ipsum dolor sit amet";
const placeholderOverview =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";
const placeholderLinks = [
  { label: "view on behance", url: "https://example.com/behance" },
  { label: "read on medium", url: "https://example.com/medium" },
  { label: "view prototype", url: "https://example.com/prototype" },
];
const placeholderFigmaDesigns = [
  { src: "/coverimg/avelia.png", alt: "Placeholder square Figma design preview", shape: "square" },
  { src: "/coverimg/zomato.png", alt: "Placeholder square Figma design preview", shape: "square" },
  { src: "/coverimg/flutter_kanpur.png", alt: "Placeholder landscape Figma design preview", shape: "landscape" },
  { src: "/coverimg/cache.png", alt: "Placeholder portrait Figma design preview", shape: "portrait" },
  { src: "/coverimg/rapido.png", alt: "Placeholder portrait Figma design preview", shape: "portrait" },
];

function renderEmphasis(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 1
      ? <span className="project-detail-emphasis" key={index}>{part}</span>
      : part
  );
}

function renderParagraphs(content, className) {
  const paragraphs = Array.isArray(content) ? content : [content];

  return paragraphs.filter(Boolean).map((paragraph, index) => (
    <p className={className} key={`${index}-${paragraph}`}>
      {renderEmphasis(paragraph)}
    </p>
  ));
}

function ProjectMedia({ project, className, alt }) {
  const src = project.coverImage || project.image;
  const isVideo = project.type === "video" || /\.(mp4|webm)(?:$|[?#])/i.test(src || "");
  const style = project.coverAspectRatio
    ? { aspectRatio: project.coverAspectRatio }
    : undefined;

  if (!src) return null;

  if (isVideo) {
    return (
      <video
        className={className}
        src={src}
        poster={project.thumbnail || undefined}
        style={style}
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }

  return <img className={className} src={src} alt={alt} style={style} />;
}

export default function ProjectDetail({ project }) {
  const featuredProject = featuredProjects.find((item) => item.url === project.url);
  const title = project.detailTitle || featuredProject?.featuredTitle || project.title;
  const projectType = project.projectType ||
    (project.type && !["image", "video"].includes(project.type) ? project.type : null);
  const metadata = [
    project.role,
    project.duration,
    projectType,
  ].filter(Boolean);
  const description = project.description || placeholderDescription;
  const caption = project.caption ?? placeholderCaption;
  const overview = project.overview || placeholderOverview;
  const links = (project.links?.length ? project.links : placeholderLinks).filter((link) =>
    link?.label && link?.url
  );
  const figmaDesigns = (project.figmaDesigns?.length
    ? project.figmaDesigns
    : placeholderFigmaDesigns
  ).filter((design) =>
    typeof design === "string" ? design : design?.src
  );

  return (
    <article className="project-detail">
      <header className="project-detail-header">
        <h1>{title}</h1>
        <a href="/" className="project-detail-home-link">go back</a>
      </header>

      <div className="project-detail-description">
        {renderParagraphs(description, "project-detail-paragraph")}
      </div>

      {metadata.length > 0 && (
        <ul className="project-detail-metadata" aria-label="Project details">
          {metadata.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )}

      <figure className="project-detail-cover">
        <ProjectMedia
          project={project}
          className="project-detail-cover-image"
          alt={title}
        />
        {caption && <figcaption className="project-detail-caption">{caption}</figcaption>}
      </figure>

      <section className="project-detail-overview" aria-label="Project overview">
        {renderParagraphs(overview, "project-detail-paragraph")}
      </section>

      <nav className="project-detail-links" aria-label="Project links">
        {links.map((link) => {
          const isExternal = /^https?:\/\//i.test(link.url);
          return (
            <a
              href={link.url}
              key={`${link.label}-${link.url}`}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
            >
              {link.label}
            </a>
          );
        })}
      </nav>

      <section className="project-detail-designs" aria-labelledby="project-detail-designs-title">
        <h2 id="project-detail-designs-title">{project.designsTitle || "figma designs"}</h2>
        <div className="project-detail-design-list">
          {figmaDesigns.map((design, index) => {
            const image = typeof design === "string" ? { src: design } : design;
            const shape = ["square", "landscape", "portrait"].includes(image.shape)
              ? image.shape
              : "square";
            return (
              <figure className={`project-detail-design project-detail-design--${shape}`} key={`${image.src}-${index}`}>
                <img
                  src={image.src}
                  alt={image.alt || `${title} design preview ${index + 1}`}
                  loading="lazy"
                />
                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </section>

      <ProjectDetailFooter />
    </article>
  );
}
