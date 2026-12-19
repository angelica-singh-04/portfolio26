import { useEffect, useRef, useState } from "react";

const CYCLE_MS = 1500;
const CLOSE_DELAY_MS = 120;
const MORE_LABEL = "5+ more"; // on the card peeking out behind the fan
const FAN_HALF_WIDTH = 112;
const FAN_HEIGHT = 148;

// A word that fans out three image cards and a "more" card on hover, and opens
// the full gallery on click.
export default function ArtWord({ children, gallery, onOpenGallery }) {
  const { images, title } = gallery;
  const count = images.length;
  const [isOpen, setIsOpen] = useState(false);
  const [isOnCards, setIsOnCards] = useState(false);
  const [step, setStep] = useState(0);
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

  useEffect(() => {
    if (!isOpen || isOnCards || count < 4) return undefined; // three already all show
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setInterval(() => setStep((value) => value + 1), CYCLE_MS);
    return () => clearInterval(timer);
  }, [isOpen, isOnCards, count]);

  if (!count) return <strong>{children}</strong>;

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

  const current = step % count;
  const slotOf = (index) => {
    const offset = (index - current + count) % count;
    if (offset === 0) return "center";
    if (offset === 1) return "right";
    return offset === count - 1 ? "left" : "hidden";
  };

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
        aria-haspopup="dialog"
        aria-label={`${children}, open ${title.toLowerCase()} gallery`}
        onFocus={(event) => {
          if (ignoreFocus.current) ignoreFocus.current = false;
          else if (event.currentTarget.matches(":focus-visible")) open();
        }}
        onBlur={close}
        onKeyDown={(event) => { if (event.key === "Escape") close(); }}
        onClick={() => openGallery(current)}
      >
        {children}
      </button>
      <span
        className="art-fan"
        aria-hidden="true"
        style={{ "--shift": `${placement.shift}px` }}
        onPointerEnter={() => setIsOnCards(true)}
        onPointerLeave={() => setIsOnCards(false)}
      >
        {images.map((image, index) => {
          const isNeeded = isPrimed && (index <= step + 2 || index === count - 1);
          return (
            <span
              key={image.src}
              className={`art-card art-card-${slotOf(index)}`}
              onClick={() => openGallery(index)}
            >
              {isNeeded && <img src={image.src} alt="" draggable="false" decoding="async" />}
            </span>
          );
        })}
        {/* With more than three images it opens on the next one not yet showing. */}
        <span
          className="art-card art-card-more"
          onClick={() => openGallery(count > 3 ? (current + 2) % count : current)}
        >
          <span>{MORE_LABEL}</span>
        </span>
      </span>
    </span>
  );
}
