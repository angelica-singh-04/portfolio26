import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { testimonials } from "../data.js";

const AUTO_SWITCH_MS = 5500;
const LONG_QUOTE = 280; // only quotes longer than this get "read more"
const PREVIEW_LENGTH = 222;
const count = testimonials.length;
const lastSlot = Math.max(3, count - 2);

function getPreview(quote) {
  if (quote.length <= LONG_QUOTE) return quote;
  const cut = quote.slice(0, PREVIEW_LENGTH + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]+$/, "")}...`;
}

// slot -1 is the next card waiting unseen in front, 0 is the open card,
// 1 and 2 are earlier cards peeking out behind it, and 3+ have faded away.
function TestimonialCard({ testimonial, slot, expanded, onToggle }) {
  const { quote, name, role, avatar, avatarColor } = testimonial;
  const textRef = useRef(null);
  const heightRef = useRef(null);
  const isFront = slot === 0;
  const preview = quote ? getPreview(quote) : "";

  // Grow or shrink smoothly between the preview and the full quote.
  useLayoutEffect(() => {
    const element = textRef.current;
    const from = heightRef.current;
    element.getAnimations().forEach((animation) => animation.cancel());
    const to = element.offsetHeight;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from !== null && !reduceMotion) {
      element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
      if (from !== to) {
        element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
          duration: 420,
          easing: "cubic-bezier(.22, 1, .36, 1)",
        });
      }
    }
    return () => { heightRef.current = element.offsetHeight; };
  }, [expanded]);

  return (
    <article
      className="testimonial-card"
      data-slot={slot < 0 ? "next" : Math.min(slot, 3)}
      style={{ zIndex: lastSlot - slot }}
      aria-hidden={!isFront}
      inert={isFront ? undefined : ""}
    >
      <div className="testimonial-content">
        <header className="testimonial-person">
          {avatar ? (
            <img className="testimonial-avatar" src={avatar} alt="" style={{ backgroundColor: avatarColor }} />
          ) : (
            <span className="testimonial-avatar" aria-hidden="true" />
          )}
          <div>
            <p className="testimonial-name">{name}</p>
            <p className="testimonial-role">{role}</p>
          </div>
        </header>
        <div className="testimonial-text" ref={textRef}>
          {quote ? (
            <blockquote className="testimonial-quote">“ {expanded || preview === quote ? `${quote} ”` : preview}</blockquote>
          ) : (
            <p className="testimonial-quote testimonial-empty">Testimonial coming soon.</p>
          )}
        </div>
        {quote && preview !== quote && (
          <button type="button" className="testimonial-more" aria-expanded={expanded} onClick={onToggle}>
            {expanded ? "read less" : "read more"}
          </button>
        )}
      </div>
    </article>
  );
}

export default function Testimonials() {
  const [step, setStep] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const stackRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(stackRef.current);
    return () => observer.disconnect();
  }, []);

  // Moves on by itself, but never while someone is reading or the stack is out of view.
  // Every switch restarts the countdown, so a click always gets the full time.
  useEffect(() => {
    if (count < 2 || expanded || hovered || focused || !onScreen) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setStep((current) => current + 1);
    }, AUTO_SWITCH_MS);
    return () => window.clearInterval(timer);
  }, [step, expanded, hovered, focused, onScreen]);

  function showNext(event) {
    if (count < 2 || event.target.closest(".testimonial-more")) return;
    if (window.getSelection()?.toString()) return; // the visitor is selecting text
    setExpanded(false);
    setStep((current) => current + 1);
    setAnnouncement(`Testimonial from ${testimonials[(step + 1) % count].name}`);
  }

  // Every card keeps its own key while it travels, so fast clicks redirect the
  // movement that is already under way instead of restarting it.
  const cards = [];
  for (let slot = count > 1 ? -1 : 0; slot <= (count > 1 ? lastSlot : 0); slot += 1) {
    const position = step - slot;
    const index = ((position % count) + count) % count;
    cards.push({ slot, position, testimonial: testimonials[index] });
  }

  return (
    <section className="testimonials" aria-label="Testimonials">
      <div
        className="testimonial-stack"
        ref={stackRef}
        onClick={showNext}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
      >
        {cards.map(({ slot, position, testimonial }) => (
          <TestimonialCard
            key={position}
            testimonial={testimonial}
            slot={slot}
            expanded={slot === 0 && expanded}
            onToggle={() => setExpanded((value) => !value)}
          />
        ))}
        {count > 1 && (
          <button type="button" className="testimonial-next" aria-label="Show next testimonial" />
        )}
      </div>
      <p className="testimonial-status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
