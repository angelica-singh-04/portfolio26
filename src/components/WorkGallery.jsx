import { projects } from "../data.js";

function ProjectCover({ project }) {
  const isVideo = project.type === "video" || /\.(mp4|webm)(?:$|[?#])/i.test(project.image);

  if (isVideo) {
    return (
      <video
        className="work-gallery-cover"
        src={project.image}
        poster={project.thumbnail || undefined}
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }

  return (
    <img
      className="work-gallery-cover"
      src={project.image}
      alt=""
      loading="lazy"
    />
  );
}

export default function WorkGallery() {
  return (
    <>
      <nav className="work-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Work</span>
      </nav>

      <h1 className="work-gallery-heading">Work</h1>

      <div className="work-gallery-grid">
        {projects.map((project) => (
          <a
            className="work-gallery-card"
            href={project.url}
            key={project.url}
            aria-label={`View ${project.title}`}
          >
            <ProjectCover project={project} />
          </a>
        ))}
      </div>
    </>
  );
}
