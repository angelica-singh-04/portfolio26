import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";

const CLOSE_MS = 240;
const SWIPE_PX = 50;

// Full-screen gallery: arrows, arrow keys, swipe and thumbnails all move between images.
export default function ArtLightbox({ gallery, startIndex, onClose }) {
  const { images, title } = gallery;
  const count = images.length;
  const [{ index, previous }, setPosition] = useState({ index: startIndex, previous: startIndex });
  const [drag, setDrag] = useState(null); // px moved while swiping
  const [isClosing, setIsClosing] = useState(false);
  const dialogRef = useRef(null);
  const thumbsRef = useRef(null);
  const pointer = useRef(null);

  const goTo = useCallback((getNext) => {
    setPosition((now) => {
      const next = (getNext(now.index) + count) % count;
      return next === now.index ? now : { index: next, previous: now.index };
    });
  }, [count]);
  const goNext = useCallback(() => goTo((now) => now + 1), [goTo]);
  const goBack = useCallback(() => goTo((now) => now - 1), [goTo]);

  // A layout effect, so the dialog closes while still on the page and focus returns.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const { body, documentElement } = document;
    // Hold the page still behind the gallery, without it jumping as the scrollbar goes.
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    documentElement.style.overflow = "hidden";
    body.style.paddingRight = `${scrollbar}px`;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      documentElement.style.overflow = "";
      body.style.paddingRight = "";
    };
  }, []);

  useEffect(() => {
    if (!isClosing) return undefined;
    const timer = setTimeout(onClose, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [isClosing, onClose]);

  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[index];
    if (!thumb) return;
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [index]);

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
      if (!start.onImage) setIsClosing(true); // a click on the empty space
      return;
    }
    setDrag(null);
    if (moved < -SWIPE_PX) goNext();
    if (moved > SWIPE_PX) goBack();
  }

  return (
    <dialog
      ref={dialogRef}
      className={`art-lightbox${isClosing ? " is-closing" : ""}${drag !== null ? " is-dragging" : ""}`}
      aria-label={`${title} gallery`}
      onCancel={(event) => {
        event.preventDefault();
        setIsClosing(true);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") goNext();
        else if (event.key === "ArrowLeft") goBack();
        else return;
        event.preventDefault();
      }}
    >
      <div className="art-lightbox-bar">
        <span>{title}</span>
        <span className="art-lightbox-counter" aria-live="polite">{index + 1} / {count}</span>
        <button type="button" className="art-lightbox-button" aria-label="Close gallery" onClick={() => setIsClosing(true)}>
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div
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
              {isNear && <img src={image.src} alt={image.caption || `${title} ${item + 1}`} draggable="false" />}
            </figure>
          );
        })}
        {count > 1 && (
          <>
            <button type="button" className="art-lightbox-button art-lightbox-back" aria-label="Previous image" onClick={goBack}>
              <CaretLeft size={20} weight="bold" aria-hidden="true" />
            </button>
            <button type="button" className="art-lightbox-button art-lightbox-next" aria-label="Next image" onClick={goNext}>
              <CaretRight size={20} weight="bold" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <p className="art-lightbox-caption" key={index}>{images[index].caption}</p>

      {count > 1 && (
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
