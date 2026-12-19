import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import CompanyHoverContent from "./CompanyHoverContent.jsx";

const OPEN_DELAY = 70; // ignores names the pointer only passes over
const CLOSE_DELAY = 140; // time to travel from the name to the card
const FADE_OUT = 200;
const GAP = 10;
const MARGIN = 12;

// One card shared by every company name. It stays mounted, so it can glide
// from name to name and reverse smoothly if the pointer changes its mind.
export function useCompanyPopover(companies) {
  const [company, setCompany] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [layout, setLayout] = useState({ x: 0, y: 0, height: 0, origin: "50% 0", glide: false });
  const anchorRef = useRef(null);
  const cardRef = useRef(null);
  const contentRef = useRef(null);
  const timerRef = useRef(null);
  const visibleRef = useRef(false);
  const fadeRef = useRef(null);
  const preloadedRef = useRef(false);

  const schedule = useCallback((action, delay) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(action, delay);
  }, []);

  const keepOpen = useCallback(() => window.clearTimeout(timerRef.current), []);

  const close = useCallback((delay = CLOSE_DELAY) => {
    schedule(() => {
      setIsOpen(false);
      window.clearTimeout(fadeRef.current);
      fadeRef.current = window.setTimeout(() => { visibleRef.current = false; }, FADE_OUT);
    }, delay);
  }, [schedule]);

  const open = useCallback((nextCompany, anchor, delay = OPEN_DELAY) => {
    schedule(() => {
      window.clearTimeout(fadeRef.current);
      anchorRef.current = anchor;
      setCompany(nextCompany);
      setIsOpen(true);
    }, delay);
  }, [schedule]);

  useLayoutEffect(() => {
    if (!isOpen || !anchorRef.current) return;
    const anchor = anchorRef.current.getBoundingClientRect();
    const width = cardRef.current.offsetWidth;
    const height = contentRef.current.offsetHeight + 2; // + borders
    const center = anchor.left + anchor.width / 2;
    const x = Math.max(MARGIN, Math.min(center - width / 2, window.innerWidth - width - MARGIN));
    const below = anchor.bottom + GAP;
    const fitsBelow = below + height <= window.innerHeight - MARGIN;
    const y = fitsBelow ? below : Math.max(MARGIN, anchor.top - height - GAP);

    setLayout({
      x: Math.round(x),
      y: Math.round(y),
      height,
      origin: `${Math.round(center - x)}px ${fitsBelow ? "0" : "100%"}`,
      glide: visibleRef.current,
    });
    visibleRef.current = true;
  }, [company, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeNow = () => close(0);
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeNow();
    };
    const onPointerDown = (event) => {
      if (!event.target.closest(".hero-company-button, .company-popover")) closeNow();
    };
    window.addEventListener("scroll", closeNow, { passive: true });
    window.addEventListener("resize", closeNow);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", closeNow);
      window.removeEventListener("resize", closeNow);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, close]);

  // Called when the mouse first reaches the bio: covers are ready by the time a
  // card opens, without slowing down the initial page load.
  const preload = useCallback((event) => {
    if (preloadedRef.current || event.pointerType === "touch") return;
    preloadedRef.current = true;
    companies.forEach(({ image, logo }) => {
      [image, logo].filter(Boolean).forEach((src) => { new Image().src = src; });
    });
  }, [companies]);

  useEffect(() => () => {
    window.clearTimeout(timerRef.current);
    window.clearTimeout(fadeRef.current);
  }, []);

  const card = (
    <div
      ref={cardRef}
      id="company-popover"
      className={`company-popover${isOpen ? " is-open" : ""}${layout.glide ? " is-gliding" : ""}`}
      role="dialog"
      aria-label={company ? `${company.name} experience` : undefined}
      aria-hidden={!isOpen}
      style={{ transform: `translate3d(${layout.x}px, ${layout.y}px, 0)` }}
      onPointerEnter={keepOpen}
      onFocus={keepOpen}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") close();
      }}
    >
      <div className="company-popover-surface" style={{ height: layout.height, transformOrigin: layout.origin }}>
        <div ref={contentRef} className="company-popover-content" key={company?.id}>
          {company && <CompanyHoverContent company={company} />}
        </div>
      </div>
    </div>
  );

  return { activeId: isOpen ? company.id : null, open, close, preload, card };
}
