import { useEffect, useRef, useState } from "react";

const CLOSE_DELAY_MS = 120;
const MORE_LABEL = "5+ more"; // on the card peeking out behind the fan
const FAN_HALF_WIDTH = 112;
const FAN_HEIGHT = 148;

// A word that fans out three image cards on hover, plus a "more" card if there are more, and opens
// the full gallery on click.
export default function ArtWord({ children, gallery, isExpanded, onOpenGallery }) {
  const { images, title } = gallery;
  const cards = images.slice(0, 3); // middle, right, left
  const [isOpen, setIsOpen] = useState(false);
  const [isPrimed, setIsPrimed] = useState(false);
  const [placement, setPlacement] = useState({ shift: 0, below: false });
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

  if (!cards.length) return <strong>{children}</strong>;

  function open() {
    clearTimeout(closeTimer.current);
    if (isOpen) return;
    const box = anchorRef.current.getBoundingClientRect();
    const center = box.left + box.width / 2;
    const limit = document.documentElement.clientWidth - FAN_HALF_WIDTH;
    setPlacement({
      shift: Math.max(FAN_HALF_WIDTH, Math.min(center, limit)) - center,
      below: box.top < FAN_HEIGHT,
    });
    setIsPrimed(true);
    setIsOpen(true);
    // Have the board's photos ready by the time someone clicks.
    if (gallery.board) images.forEach((image) => { new Image().src = image.src; });
  }

  function close() {
    clearTimeout(closeTimer.current);
    setIsOpen(false);
  }

  function openGallery(index) {
    close();
    ignoreFocus.current = true; // focus comes back to the word when the gallery closes
    onOpenGallery(gallery, index);
  }

  // The word and the "more" card open everything; a single card opens its own image.
  const openAll = (index) => openGallery(gallery.board ? null : index);

  const slots = cards.length === 2 ? ["center", "right"] : ["center", "right", "left"];

  return (
    <span
      ref={anchorRef}
      className={`art-word${isOpen ? " is-open" : ""}${placement.below ? " is-below" : ""}`}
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
        onClick={() => openAll(0)}
      >
        {children}
      </button>
      <span
        className="art-fan"
        aria-hidden="true"
        style={{ "--shift": `${placement.shift}px` }}
      >
        {cards.map((image, index) => (
          <span
            key={image.src}
            className={`art-card art-card-${slots[index]}`}
            onClick={() => openGallery(index)}
          >
            {isPrimed && <img src={image.src} alt="" draggable="false" decoding="async" />}
          </span>
        ))}
        {/* Without a board it opens on the first image that is not in the fan. */}
        {images.length > 3 && (
          <span className="art-card art-card-more" onClick={() => openAll(3)}>
            <span>{MORE_LABEL}</span>
          </span>
        )}
      </span>
    </span>
  );
}
