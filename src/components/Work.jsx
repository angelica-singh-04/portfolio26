import { featuredProjects } from "../data.js";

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
                <img src={project.featuredImage || project.image} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="featured-project-title">{project.featuredTitle}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
