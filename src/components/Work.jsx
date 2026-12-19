import { ArrowUpRight } from "@phosphor-icons/react";
import { featuredProjects } from "../data.js";

// About twice the displayed size is the sweet spot for crisp small text:
// the full-size originals only look right on high-resolution (2x and up) screens.
function coverSrcSet(base, fullSize) {
  if (!base) return undefined;
  return `${base}-480.png 1x, ${base}-640.png 1.25x, ${base}-800.png 1.5x, ${fullSize} 2x`;
}

export default function Work() {
  return (
    <section className="featured-projects" aria-labelledby="featured-projects-heading">
      <header className="featured-projects-header">
        <h2 id="featured-projects-heading" className="featured-projects-title">
          featured projects
        </h2>
        <a className="featured-projects-more" href="/work">
          view more
        </a>
      </header>

      <ul className="featured-projects-track" aria-label="Featured projects">
        {featuredProjects.map((project) => (
          <li className="featured-project-item" key={project.url}>
            <a
              className="featured-project-card"
              href={project.url}
              aria-label={`View ${project.featuredTitle}`}
            >
              <span className="featured-project-visual" aria-hidden="true">
                <img
                  className={project.featuredImageDark && "cover-light"}
                  srcSet={coverSrcSet(project.featuredSizes, project.featuredImage)}
                  src={project.featuredImage || project.image}
                  alt=""
                  decoding="async"
                />
                {/* Both covers load up front, so switching theme never shows an empty card */}
                {project.featuredImageDark && (
                  <img
                    className="cover-dark"
                    srcSet={coverSrcSet(project.featuredSizesDark, project.featuredImageDark)}
                    src={project.featuredImageDark}
                    alt=""
                    decoding="sync"
                  />
                )}
              </span>
              <span className="featured-project-title">
                {project.featuredTitle}
                <ArrowUpRight className="hover-arrow" size={12} weight="bold" aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
        <li className="featured-project-soon">coming soon..(hopefully)</li>
      </ul>
    </section>
  );
}
