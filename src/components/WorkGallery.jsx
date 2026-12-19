import { useState } from "react";
import { projects, workGallerySamples } from "../data.js";

const categories = ["All", "Illustrations", "Experiments", "UI/UX"];
const galleryItems = [
  ...projects.map((project) => ({
    ...project,
    id: project.url,
    categories: project.categories || ["UI/UX"],
  })),
  ...workGallerySamples.map((sample) => ({
    ...sample,
    isSample: true,
  })),
];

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
        onMouseEnter={(event) => event.currentTarget.pause()}
        onMouseLeave={(event) => event.currentTarget.play()}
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
  const [selectedCategory, setSelectedCategory] = useState("All");
  const visibleItems = selectedCategory === "All"
    ? galleryItems
    : galleryItems.filter((item) => item.categories.includes(selectedCategory));

  return (
    <>
      <header className="work-gallery-header">
        <nav className="work-gallery-tabs" aria-label="Work categories">
          {categories.map((category) => {
            const count = category === "All"
              ? galleryItems.length
              : galleryItems.filter((item) => item.categories.includes(category)).length;

            return (
              <button
                className={`work-gallery-tab${selectedCategory === category ? " is-active" : ""}`}
                type="button"
                key={category}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                <span>{category}</span>
                <span className="work-gallery-tab-count">{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </nav>
        <a className="work-gallery-home-link" href="/">
          <span style={{ fontSize: "13px" }}>go home</span>
        </a>
      </header>

      <div className="work-gallery-grid">
        {visibleItems.map((project) => {
          const cardStyle = { aspectRatio: project.aspectRatio };
          const cover = <ProjectCover project={project} />;

          return project.isSample ? (
            <div className="work-gallery-card work-gallery-card-sample" key={project.id} style={cardStyle} aria-hidden="true">
              {cover}
            </div>
          ) : (
            <a
              className="work-gallery-card"
              href={project.url}
              key={project.id}
              style={cardStyle}
              aria-label={`View ${project.title}`}
            >
              {cover}
            </a>
          );
        })}
      </div>
    </>
  );
}
