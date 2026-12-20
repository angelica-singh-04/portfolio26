import { useEffect, useRef, useState } from "react";

const STEP_MS = 1600; // sliders: time between two changes, the move itself takes 1s
const CLOSE_DELAY_MS = 120;
const MORE_LABEL = "5+ more"; // on the card peeking out behind the fan
const FAN_HALF_WIDTH = 112;
const SLIDER_HALF_WIDTH = 128; // its cards swing out further
const FAN_HEIGHT = 148;

// Places in the fan, counted from the front card. "back" ones wait out of sight.
const SLOTS = [[0, "center"], [1, "right"], [-1, "left"], [-2, "back"], [2, "back"]];

// The cards to draw right now, always in file order so none is re-inserted mid-move.
function cardsAt(step, images, isSlider) {
  const cards = new Map();
  SLOTS.forEach(([offset, slot]) => {
    if (!isSlider && (slot === "back" || (slot === "left" && images.length < 3))) return;
    const index = isSlider ? (step + offset + images.length) % images.length : (offset + 3) % 3;
    if (images[index] && !cards.has(index)) cards.set(index, { index, slot, image: images[index] });
  });
  return [...cards.values()].sort((a, b) => a.index - b.index);
}

// A word that fans out three image cards on hover, plus a "more" card if there are more.
// A slider (see gallery.js) has no "more" card: it keeps dealing through all its images.
// A click opens the board, or the large view when there is no board.
export default function ArtWord({ children, gallery, isExpanded, onOpenGallery }) {
  const { images, title } = gallery;
  const isSlider = Boolean(gallery.isSlider) && images.length > 2;
  const [isOpen, setIsOpen] = useState(false);
  const [isPrimed, setIsPrimed] = useState(false);
  const [isOnCards, setIsOnCards] = useState(false);
  const [step, setStep] = useState(0); // the image in front
  const [placement, setPlacement] = useState({ shift: 0, below: false });
  const [isDealing, setIsDealing] = useState(false);
  const anchorRef = useRef(null);
  const closeTimer = useRef(null);
  const ignoreFocus = useRef(false);

  useEffect(() => {
    // Fetch the first cards once the page has settled, so the first hover is instant.
    const timer = setTimeout(() => setIsPrimed(true), 900);
    return () => {
      clearTimeout(timer);
      clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!isSlider || !isOpen || isOnCards) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let isCurrent = true;
    const timer = setTimeout(async () => {
      // Have the next image fully ready first, so the move never stutters.
      const next = new Image();
      next.src = images[(step + 2) % images.length].src;
      await next.decode().catch(() => {});
      if (!isCurrent) return;
      setIsDealing(true);
      setStep((step + 1) % images.length);
    }, STEP_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [isSlider, isOpen, isOnCards, step, images]);

  if (!images.length) return <strong>{children}</strong>;

  function open() {
    clearTimeout(closeTimer.current);
    if (isOpen) return;
    const box = anchorRef.current.getBoundingClientRect();
    const center = box.left + box.width / 2;
    const room = isSlider ? SLIDER_HALF_WIDTH : FAN_HALF_WIDTH;
    const limit = document.documentElement.clientWidth - room;
    setPlacement({
      shift: Math.max(room, Math.min(center, limit)) - center,
      below: box.top < FAN_HEIGHT,
    });
    setStep(0); // a slider always starts with its first image
    setIsDealing(false);
    setIsPrimed(true);
    setIsOpen(true);
    // Have the board's photos ready by the time someone clicks.
    if (gallery.board) images.forEach((image) => { new Image().src = image.src; });
  }

  function close() {
    clearTimeout(closeTimer.current);
    setIsOpen(false);
    setIsOnCards(false);
  }

  function openGallery(index) {
    close();
    ignoreFocus.current = true; // focus comes back to the word when the gallery closes
    onOpenGallery(gallery, index);
  }

  // The word and the "more" card open everything; a single card opens its own image.
  const openAll = (index) => openGallery(gallery.board ? null : index);

  return (
    <span
      ref={anchorRef}
      className={`art-word${isOpen ? " is-open" : ""}${isSlider ? " is-slider" : ""}${isDealing ? " is-dealing" : ""}${placement.below ? " is-below" : ""}`}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") open(); }}
      onPointerLeave={() => {
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(close, CLOSE_DELAY_MS);
      }}
    >
      <button
        type="button"
        className="about-hover-button"
        aria-haspopup={gallery.board ? undefined : "dialog"}
        aria-expanded={gallery.board ? isExpanded : undefined}
        aria-label={`${children}, open ${title.toLowerCase()} gallery`}
        onFocus={(event) => {
          if (ignoreFocus.current) ignoreFocus.current = false;
          else if (event.currentTarget.matches(":focus-visible")) open();
        }}
        onBlur={close}
        onKeyDown={(event) => { if (event.key === "Escape") close(); }}
        onClick={() => openAll(isOpen ? step : 0)}
      >
        {children}
      </button>
      {/* Pointing at the cards holds a slider still, so one can be picked. */}
      <span
        className="art-fan"
        aria-hidden="true"
        style={{ "--shift": `${placement.shift}px` }}
        onPointerEnter={() => setIsOnCards(true)}
        onPointerLeave={() => setIsOnCards(false)}
      >
        {cardsAt(step, images, isSlider).map(({ image, index, slot }) => (
          <span
            key={image.src}
            className={`art-card art-card-${slot}`}
            onClick={() => openGallery(index)}
          >
            {isPrimed && <img src={image.src} alt="" draggable="false" decoding="async" />}
          </span>
        ))}
        {/* Without a board it opens on the first image that is not in the fan. */}
        {!isSlider && images.length > 3 && (
          <span className="art-card art-card-more" onClick={() => openAll(3)}>
            <span>{MORE_LABEL}</span>
          </span>
        )}
      </span>
    </span>
  );
}
