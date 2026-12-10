import { useLayoutEffect, useRef, useState } from "react";
import { experience } from "../data.js";

// Turns "Hello **world**" into Hello <strong>world</strong>
function renderBold(text) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : part
  );
}

function InfoCardContent({ item }) {
  return (
    <div className="info-card-content">
      {item.points.map((point, i) => (
        <div key={i} className="info-card-point">
          <img src="/logos/p1.png" alt="" className="flower-image" height="22" width="22" />
          <p>{renderBold(point)}</p>
        </div>
      ))}
      <div className="info-card-footer">
        <span>{item.role}</span>
        <span>{item.duration}</span>
      </div>
    </div>
  );
}

export default function Experience() {
  const [activeIndex, setActiveIndex] = useState(0); // which row the card describes
  const [cardLeft, setCardLeft] = useState(0);
  const [cardTop, setCardTop] = useState(0);
  const [showCard, setShowCard] = useState(false);   // card visible or hidden
  const [mobileOpenIndex, setMobileOpenIndex] = useState(null);
  const [pointerLogo, setPointerLogo] = useState(null);
  const sectionRef = useRef(null);
  const cardRef = useRef(null);
  const pointerRef = useRef(null);

  const active = experience[activeIndex];

  // When the mouse enters a row, move the card to line up with it
  function handleEnter(index, event) {
    setActiveIndex(index);
    setCardLeft(getCardLeft(event.currentTarget));
    setShowCard(true);
    setPointerLogo(experience[index].logo);
    handleMove(event);
  }

  function handleMove(event) {
    if (!pointerRef.current || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
    pointerRef.current.style.left = `${event.clientX}px`;
    pointerRef.current.style.top = `${event.clientY}px`;
  }

  function handleFocus(index, event) {
    setActiveIndex(index);
    setCardLeft(getCardLeft(event.currentTarget));
    setShowCard(true);
    setPointerLogo(null);
  }

  function getCardLeft(row) {
    const companyList = row.closest("ul");
    const section = row.closest("section");
    return companyList.getBoundingClientRect().right - section.getBoundingClientRect().left + 12;
  }

  function handleLeave() {
    setShowCard(false);
    setPointerLogo(null);
  }

  useLayoutEffect(() => {
    if (!showCard || !sectionRef.current || !cardRef.current) return;

    const sectionBounds = sectionRef.current.getBoundingClientRect();
    const rows = sectionRef.current.querySelectorAll(".experience-row");
    const row = rows[activeIndex];
    if (!row) return;

    const firstRowBounds = rows[0].getBoundingClientRect();
    const lastRowBounds = rows[rows.length - 1].getBoundingClientRect();
    const rowBounds = row.getBoundingClientRect();
    const itemCenter = rowBounds.top - sectionBounds.top + rowBounds.height / 2;
    const idealTop = itemCenter - cardRef.current.offsetHeight / 2;
    const minTop = firstRowBounds.top - sectionBounds.top;
    const maxTop = Math.min(
      lastRowBounds.bottom - sectionBounds.top - cardRef.current.offsetHeight,
      sectionBounds.height - cardRef.current.offsetHeight
    );
    const finalTop = Math.max(
      minTop,
      Math.min(idealTop, maxTop)
    );

    setCardTop(finalTop);
  }, [activeIndex, showCard]);

  return (
    <section className="relative" ref={sectionRef}>
      <h2 className="section-title">experience</h2>

      <div className="mt-2">
        <ul
          onMouseLeave={handleLeave}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setShowCard(false);
          }}
          className="w-fit experience-list"
        >
          {experience.map((item, index) => (
            <li key={item.company} className="experience-list-item">
              <button
                type="button"
                id={`experience-company-${index}`}
                aria-expanded={mobileOpenIndex === index}
                aria-controls={`experience-mobile-card-${index}`}
                onClick={() => setMobileOpenIndex((current) => current === index ? null : index)}
                onMouseEnter={(e) => handleEnter(index, e)}
                onMouseMove={handleMove}
                onFocus={(e) => handleFocus(index, e)}
                className={`experience-row flex cursor-default items-center gap-2 py-[3px] ${
                  showCard && activeIndex === index ? "experience-row-active" : ""
                }`}
              >
                <img className="company-icon" src={item.logo} alt={`${item.company} logo`} />
                <span className="company-name">{item.company}</span>
                {item.current && <span className="muted" style={{ color: "#9c9c9c" }}>current</span>}
              </button>
              {mobileOpenIndex === index && (
                <div
                  id={`experience-mobile-card-${index}`}
                  className="info-card info-card-visible experience-mobile-card"
                >
                  <InfoCardContent item={item} />
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* <img
          ref={pointerRef}
          src={pointerLogo || undefined}
          alt=""
          aria-hidden="true"
          className={`pointer-logo ${pointerLogo ? "pointer-logo-visible" : ""}`}
        /> */}

        {/* The details card stays aligned with the section while its content follows the hovered row. */}
        <div
          ref={cardRef}
          className={`info-card experience-desktop-card ${showCard ? "info-card-visible" : ""} mt-4 md:absolute md:mt-0 md:w-[380px]`}
          style={{ left: cardLeft, top: cardTop }}
        >
          <InfoCardContent item={active} key={activeIndex} />
        </div>
      </div>
    </section>
  );
}
