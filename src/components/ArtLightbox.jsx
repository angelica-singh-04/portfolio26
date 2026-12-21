import { useCallback, useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import useModal from "./useModal.js";

const CLOSE_MS = 240;
const SWIPE_PX = 50;

// Full-screen gallery: arrows, arrow keys, swipe and thumbnails all move between images.
// variant="minimal" is the plain white version used by the work gallery: just the
// art, two small arrows and a "back" link under it.
export default function ArtLightbox({ gallery, startIndex, onClose, variant }) {
  const minimal = variant === "minimal";
  const { images, title } = gallery;
  const count = images.length;
  const [{ index, previous }, setPosition] = useState({ index: startIndex, previous: startIndex });
  const [drag, setDrag] = useState(null); // px moved while swiping
  const { dialogRef, isClosing, close } = useModal(onClose, CLOSE_MS);
  const thumbsRef = useRef(null);
  const stageRef = useRef(null);
  const pointer = useRef(null);

  const goTo = useCallback((getNext) => {
    setPosition((now) => {
      const next = (getNext(now.index) + count) % count;
      return next === now.index ? now : { index: next, previous: now.index };
    });
  }, [count]);
  const goNext = useCallback(() => goTo((now) => now + 1), [goTo]);
  const goBack = useCallback(() => goTo((now) => now - 1), [goTo]);

  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[index];
    if (!thumb) return;
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [index]);

  // In the minimal viewer the arrows sit just beside the art, not at the screen
  // edges. Layout sizes (not on-screen ones) are used, so a sliding image doesn't
  // throw them off.
  const placeArrows = useCallback(() => {
    const stage = stageRef.current;
    const image = stage?.querySelector(".art-slide.is-current img");
    if (!minimal || !image?.offsetWidth) return;
    const left = image.parentElement.offsetLeft + image.offsetLeft;
    stage.style.setProperty("--art-left", `${left}px`);
    stage.style.setProperty("--art-right", `${stage.clientWidth - left - image.offsetWidth}px`);
  }, [minimal]);
  useEffect(() => {
    placeArrows();
    if (!minimal) return undefined;
    const watcher = new ResizeObserver(placeArrows);
    watcher.observe(stageRef.current);
    return () => watcher.disconnect();
  }, [index, minimal, placeArrows]);

  // Which side of the current image each one waits on; the two ends are neighbours.
  const offsetFrom = (item, center) => {
    if (count > 2 && center === 0 && item === count - 1) return -1;
    if (count > 2 && center === count - 1 && item === 0) return 1;
    return item - center;
  };

  function onPointerDown(event) {
    if (event.button !== 0 || event.target.closest("button")) return;
    pointer.current = { id: event.pointerId, x: event.clientX, onImage: event.target.tagName === "IMG" };
  }

  function onPointerMove(event) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const moved = event.clientX - start.x;
    if (drag === null && Math.abs(moved) < 6) return;
    if (drag === null) event.currentTarget.setPointerCapture(event.pointerId);
    setDrag(count > 1 ? moved : moved / 4);
  }

  function onPointerUp(event) {
    const start = pointer.current;
    pointer.current = null;
    if (!start) return;
    const moved = event.clientX - start.x;
    if (drag === null) {
      if (!start.onImage) close(); // a click on the empty space
      return;
    }
    setDrag(null);
    if (moved < -SWIPE_PX) goNext();
    if (moved > SWIPE_PX) goBack();
  }

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      className={`art-lightbox${minimal ? " art-lightbox--minimal" : ""}${isClosing ? " is-closing" : ""}${drag !== null ? " is-dragging" : ""}`}
      aria-label={`${title} gallery`}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") goNext();
        else if (event.key === "ArrowLeft") goBack();
        else return;
        event.preventDefault();
      }}
    >
      {minimal ? (
        <span className="art-lightbox-counter visually-hidden" aria-live="polite">{index + 1} / {count}</span>
      ) : (
        <div className="art-lightbox-bar">
          <span>{title}</span>
          <span className="art-lightbox-counter" aria-live="polite">{index + 1} / {count}</span>
          <button type="button" className="art-lightbox-button" aria-label="Close gallery" onClick={close}>
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
      )}

      <div
        ref={stageRef}
        className="art-lightbox-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { pointer.current = null; setDrag(null); }}
      >
        {images.map((image, item) => {
          const offset = offsetFrom(item, index);
          const before = offsetFrom(item, previous);
          const isNear = Math.abs(offset) <= 1 || item === previous;
          return (
            <figure
              key={image.src}
              className={`art-slide${offset === 0 ? " is-current" : ""}${offset * before < 0 ? " is-swapping-side" : ""}`}
              style={{ transform: `translateX(calc(${Math.sign(offset) * 100}% + ${drag ?? 0}px))` }}
              aria-hidden={offset !== 0}
            >
              {isNear && (
                <img
                  src={image.src}
                  alt={image.caption || `${title} ${item + 1}`}
                  draggable="false"
                  onLoad={offset === 0 ? placeArrows : undefined}
                />
              )}
            </figure>
          );
        })}
        {count > 1 && (
          <>
            <button type="button" className="art-lightbox-button art-lightbox-back" aria-label="Previous image" onClick={goBack}>
              <CaretLeft size={minimal ? 18 : 20} weight={minimal ? "light" : "bold"} aria-hidden="true" />
            </button>
            <button type="button" className="art-lightbox-button art-lightbox-next" aria-label="Next image" onClick={goNext}>
              <CaretRight size={minimal ? 18 : 20} weight={minimal ? "light" : "bold"} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {minimal ? (
        <button type="button" className="art-lightbox-close-text" onClick={close}>back to all works</button>
      ) : (
        <p className="art-lightbox-caption" key={index}>{images[index].caption}</p>
      )}

      {count > 1 && !minimal && (
        <div className="art-thumbs" ref={thumbsRef}>
          {images.map((image, item) => (
            <button
              type="button"
              key={image.src}
              className="art-thumb"
              aria-label={`Show image ${item + 1}`}
              aria-current={item === index}
              onClick={() => goTo(() => item)}
            >
              <img src={image.src} alt="" loading="lazy" draggable="false" />
            </button>
          ))}
        </div>
      )}
    </dialog>
  );
}
