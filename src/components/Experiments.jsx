import { useRef } from "react";
import { experiments } from "../experiments.js";

function ExperimentArtwork({ experiment }) {
  if (experiment.component) {
    const Component = experiment.component;
    return (
      <div className="experiment-component">
        <Component experiment={experiment} />
      </div>
    );
  }

  if (experiment.type === "image" || experiment.type === "gif") {
    return experiment.src ? (
      <img className="experiment-asset" src={experiment.src} alt={experiment.title} />
    ) : null;
  }

  if (experiment.type === "video") {
    return experiment.src ? (
      <video
        className="experiment-asset"
        src={experiment.src}
        poster={experiment.thumbnail || undefined}
        autoPlay
        muted
        loop
        playsInline
      />
    ) : null;
  }

  if ((experiment.type === "iframe" || experiment.type === "component") && experiment.src) {
    return (
      <iframe
        className="experiment-embed"
        src={experiment.src}
        title={experiment.title}
        sandbox="allow-scripts allow-same-origin"
        allow="autoplay; fullscreen"
        allowFullScreen
      />
    );
  }

  return experiment.shapes?.map((shape, index) => (
    <span
      key={`${shape.kind}-${index}`}
      className="shape-mover"
      style={{
        left: `${shape.left}%`,
        top: `${shape.top}%`,
        "--depth": `${shape.depth}px`,
      }}
    >
      <span
        className={`shape shape-${shape.kind} float-${index % 3}`}
        style={{ width: shape.size, height: shape.size, background: shape.color }}
      />
    </span>
  ));
}

function getAlignment(position = "center") {
  const parts = position.split("-");
  const horizontal = parts.find((part) => ["left", "right"].includes(part)) || "center";
  const vertical = parts.find((part) => ["top", "bottom"].includes(part)) || "center";
  const justifyContent = { left: "flex-start", center: "center", right: "flex-end" }[horizontal];
  const alignItems = { top: "flex-start", center: "center", bottom: "flex-end" }[vertical];

  return {
    alignItems,
    justifyContent,
    transformOrigin: `${vertical} ${horizontal}`,
  };
}

function ExperimentPreview({ experiment, expanded = false }) {
  const preview = experiment.preview || {};
  const alignment = getAlignment(preview.position);
  const style = {
    "--preview-width": expanded ? "100%" : preview.width || "100%",
    "--preview-height": expanded ? "100%" : preview.height || "100%",
    "--preview-scale": expanded ? 1 : preview.scale ?? 1,
    "--preview-padding": expanded ? "0px" : preview.padding || "0px",
    "--preview-background": preview.background || "transparent",
    "--preview-radius": preview.borderRadius || "0px",
    "--preview-overflow": preview.overflow || "hidden",
    "--preview-max-width": preview.responsive === false ? "none" : "100%",
    "--preview-max-height": preview.responsive === false ? "none" : "100%",
    "--preview-align-x": alignment.justifyContent,
    "--preview-align-y": alignment.alignItems,
    "--preview-transform-origin": alignment.transformOrigin,
    "--preview-rotation": expanded ? "0deg" : preview.rotation || "0deg",
  };

  return (
    <div
      className={`experiment-preview${expanded ? " experiment-preview-expanded" : ""}`}
      style={style}
    >
      <div className="experiment-preview-frame">
        <ExperimentArtwork experiment={experiment} />
      </div>
    </div>
  );
}

function ExperimentOpenLink({ experiment }) {
  const destination = experiment.standaloneUrl || experiment.url || experiment.src;
  if (!destination) return null;

  return (
    <a
      href={destination}
      target="_blank"
      rel="noopener noreferrer"
      className="experiment-open-link"
      aria-label={`Open ${experiment.title} in a new tab`}
      title="Open in a new tab"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 4h6v6M20 4l-9 9" />
        <path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" />
      </svg>
    </a>
  );
}

function ExperimentCard({ experiment, onMouseMove, onMouseLeave }) {
  const tags = experiment.tags || [];
  const hasInteractivePreview = Boolean(
    experiment.component
      || (["iframe", "video", "image", "gif", "component"].includes(experiment.type)
        && experiment.src)
  );
  const cardContent = (
    <>
      <ExperimentPreview experiment={experiment} />
      <span className="chip experiment-label">{experiment.title}</span>
      {tags.length > 0 && (
        <span className="experiment-tags">
          {tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
        </span>
      )}
    </>
  );

  if (!hasInteractivePreview && experiment.url) {
    return (
      <div className="experiment-column">
        <a
          href={experiment.url}
          className="experiment-card"
          onMouseMove={onMouseMove}
          onMouseLeave={onMouseLeave}
        >
          {cardContent}
        </a>
        <ExperimentOpenLink experiment={experiment} />
      </div>
    );
  }

  return (
    <div className="experiment-column">
      <div
        className="experiment-card"
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        {cardContent}
      </div>
      <ExperimentOpenLink experiment={experiment} />
    </div>
  );
}

export default function Experiments() {
  const carouselRef = useRef(null);
  const visibleExperiments = experiments
    .filter((experiment) => experiment.visible !== false)
    .sort((a, b) => a.order - b.order);

  function handleMouseMove(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - 0.5) * 2;
    const y = ((event.clientY - box.top) / box.height - 0.5) * 2;
    event.currentTarget.style.setProperty("--mx", x);
    event.currentTarget.style.setProperty("--my", y);
  }

  function handleMouseLeave(event) {
    event.currentTarget.style.setProperty("--mx", 0);
    event.currentTarget.style.setProperty("--my", 0);
  }

  function scrollCarousel(direction) {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const card = carousel.querySelector(".experiment-column");
    const gap = parseFloat(getComputedStyle(carousel).columnGap) || 22;
    const distance = card ? card.getBoundingClientRect().width + gap : carousel.clientWidth;
    carousel.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h2 className="section-title">experiments</h2>
        <div className="experiment-heading-actions">
          <button
            type="button"
            className="experiment-scroll-button"
            aria-label="Scroll to previous experiments"
            onClick={() => scrollCarousel(-1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            className="experiment-scroll-button"
            aria-label="Scroll to next experiments"
            onClick={() => scrollCarousel(1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
          {/* <a href="/experiments" className="dotted-link muted">view more</a> */}
        </div>
      </div>

      <div
        className="experiments-row mt-5"
        id="experiments-carousel"
        ref={carouselRef}
        aria-label="Experiment cards"
      >
        {visibleExperiments.map((experiment) => (
          <ExperimentCard
            key={experiment.id}
            experiment={experiment}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          />
        ))}
      </div>
    </section>
  );
}
