import { useState } from "react";
import Flower from "./Flower.jsx";
import { projects } from "../data.js";

export default function Work() {
  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="section-title">work</h2>
        <a href="/work" className="dotted-link muted">view more</a>
      </div>

      <div
        className="work-preview mt-2 flex flex-col gap-0 md:flex-row"
        onMouseLeave={() => setActiveIndex(null)}
      >
        {/* Project list */}
        <ul
          className="flex flex-col gap-0 md:w-[230px] md:shrink-0"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setActiveIndex(null);
          }}
        >
          {projects.map((project, index) => (
            <li key={project.title}>
              <a
                href={project.url}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                className="work-row flex items-center gap-2 py-[2px]"
              >
                {/* <Flower variation={project.flower} size={22} /> */}
                <span>{project.title}</span>
              </a>
            </li>
          ))}
        </ul>

        {/* Preview card: every cover image is stacked; only the hovered one fades in */}
        <div className={`preview-card ${activeIndex !== null ? "preview-card-visible" : ""}`}>
          {projects.map((project, index) => (
            <img
              key={project.title}
              src={project.image}
              alt={project.title}
              className={`preview-image ${index === activeIndex ? "preview-image-visible" : ""}`}
            />
          ))}
          {activeIndex !== null && (
            <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
              {projects[activeIndex].tags.map((tag) => (
                <span key={tag} className="chip">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
