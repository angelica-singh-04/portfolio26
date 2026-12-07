import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { projects } from "../data.js";

function ProjectCover({ project }) {
  const isVideo = project.type === "video" || /\.(mp4|webm)(?:$|[?#])/i.test(project.image);

  if (isVideo) {
    return (
      <video
        className="work-detail-cover"
        src={project.image}
        poster={project.thumbnail || undefined}
        autoPlay
        loop
        muted
        playsInline
      />
    );
  }

  return <img className="work-detail-cover" src={project.image} alt={project.title} />;
}

export default function WorkDetail({ project }) {
  const projectIndex = projects.indexOf(project);
  const previousProject = projects[projectIndex - 1];
  const nextProject = projects[projectIndex + 1];

  return (
    <>
      <nav className="work-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <a href="/work">Work</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{project.title}</span>
      </nav>

      <a className="work-back-link" href="/work">
        <HugeiconsIcon icon={ArrowLeft01Icon} size={17} strokeWidth={1.8} />
        All work
      </a>

      <article className="work-detail">
        <header className="work-detail-header">
          <h1>{project.title}</h1>
          {project.tags?.length > 0 && (
            <ul className="work-detail-tags" aria-label="Tools">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
        </header>
        <ProjectCover project={project} />
        <p className="work-detail-note">Project details coming soon.</p>
      </article>

      <nav className="work-project-navigation" aria-label="Other projects">
        {previousProject && <a href={previousProject.url}>← {previousProject.title}</a>}
        {nextProject && <a href={nextProject.url}>{nextProject.title} →</a>}
      </nav>
    </>
  );
}
