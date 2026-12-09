import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Behance01Icon,
  Linkedin02Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { introCompanies, profile } from "../data.js";
import CompanyHoverContent from "./CompanyHoverContent.jsx";

const SOCIAL_ICON_STROKE_WIDTH = 1.8;

function CompanyMention({
  company,
  isActive,
  cardPosition,
  cardRef,
  isClosing,
  onOpen,
  onClose,
  onToggle,
}) {
  return (
    <span
      className="hero-company-anchor"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") onOpen(company, event);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") onClose();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onClose();
      }}
    >
      <button
        type="button"
        className="hero-company-button"
        aria-haspopup="dialog"
        aria-expanded={isActive}
        aria-controls={isActive ? `company-card-${company.id}` : undefined}
        onFocus={(event) => onOpen(company, event)}
        onClick={(event) => onToggle(company, event)}
      >
        {company.name}
      </button>
      {isActive && (
        <span
          ref={cardRef}
          id={`company-card-${company.id}`}
          className={`hero-company-card${isClosing ? " hero-company-card-closing" : ""}`}
          role="dialog"
          aria-label={`${company.name} experience`}
          style={{
            left: `${cardPosition?.left ?? 0}px`,
            top: `${cardPosition?.top ?? 0}px`,
            visibility: cardPosition ? "visible" : "hidden",
          }}
        >
          <CompanyHoverContent company={company} />
        </span>
      )}
    </span>
  );
}

export default function Header() {
  const [activeCompanyId, setActiveCompanyId] = useState(null);
  const [cardPosition, setCardPosition] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const cardRef = useRef(null);
  const anchorRef = useRef(null);
  const closeTimerRef = useRef(null);
  const activeCompany = introCompanies.find((company) => company.id === activeCompanyId);

  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);

  function closeCompanyCard() {
    if (activeCompanyId === null || closeTimerRef.current !== null) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveCompanyId(null);
      setCardPosition(null);
      setIsClosing(false);
      anchorRef.current = null;
      closeTimerRef.current = null;
    }, 180);
  }

  function openCompanyCard(company, event) {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    anchorRef.current = event.currentTarget;
    setCardPosition(null);
    setIsClosing(false);
    setActiveCompanyId(company.id);
  }

  function toggleCompanyCard(company, event) {
    if (!window.matchMedia("(hover: none)").matches) return;
    if (activeCompanyId === company.id) {
      closeCompanyCard();
      return;
    }
    openCompanyCard(company, event);
  }

  useLayoutEffect(() => {
    if (!activeCompany || !anchorRef.current || !cardRef.current) return;

    const anchorBounds = anchorRef.current.getBoundingClientRect();
    const cardBounds = cardRef.current.getBoundingClientRect();
    const margin = 12;
    const left = Math.max(
      margin,
      Math.min(
        anchorBounds.left + anchorBounds.width / 2 - cardBounds.width / 2,
        window.innerWidth - cardBounds.width - margin
      )
    );
    let top = anchorBounds.bottom + 10;

    if (top + cardBounds.height > window.innerHeight - margin) {
      top = anchorBounds.top - cardBounds.height - 10;
    }

    top = Math.max(margin, Math.min(top, window.innerHeight - cardBounds.height - margin));
    setCardPosition({ left, top });
  }, [activeCompany]);

  const socialLinks = [
    { label: "Twitter", href: profile.twitterUrl, icon: NewTwitterIcon },
    { label: "LinkedIn", href: profile.linkedinUrl, icon: Linkedin02Icon },
    { label: "Behance", href: profile.behanceUrl, icon: Behance01Icon },
  ];

  const companyMention = (id) => {
    const company = introCompanies.find((item) => item.id === id);
    return (
      <CompanyMention
        key={company.id}
        company={company}
        isActive={activeCompanyId === company.id}
        cardPosition={cardPosition}
        cardRef={cardRef}
        isClosing={isClosing}
        onOpen={openCompanyCard}
        onClose={closeCompanyCard}
        onToggle={toggleCompanyCard}
      />
    );
  };

  return (
    <header className="hero-section">
      <div className="hero-top">
        <div className="hero-identity">
          <h1 className="hero-name">Angelica</h1>
          <p className="hero-role">Product Designer</p>
        </div>
        <nav className="hero-social-links" aria-label="Social links">
          {socialLinks.map(({ label, href, icon: Icon }) => (
            <a
              className="hero-social-link"
              href={href}
              key={label}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
            >
              <HugeiconsIcon
                icon={Icon}
                size={18}
                strokeWidth={SOCIAL_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </a>
          ))}
        </nav>
      </div>

      <div className="hero-copy">
        <p>
          Currently, I&apos;m with {companyMention("rapido")}. Before that, I shaped intuitive
          observability workflows for {companyMention("parseable")}, built workflows for{" "}
          {companyMention("rapsora")} and {companyMention("trudev")}, crafted gaming experiences at{" "}
          {companyMention("lazy-trunk")}, designed AI-powered products at{" "}
          {companyMention("artizence")}, and worked on AI-driven travel experiences at{" "}
          {companyMention("wandergenie")}.
        </p>
        <p>
          I&apos;m a product designer based in India, with 3 years of experience across B2B SaaS,
          AI-powered products, and G2C platforms. More{" "}
          <a className="hero-link hero-link-bold" href="/about">about me :)</a>
        </p>
        <p>
          Open to work on your project, drop a mail{" "}
          <a className="hero-link hero-link-bold" href="https://mail.google.com/mail/?view=cm&fs=1&to=angelicasingh2004@gmail.com"
  target="_blank"
  rel="noopener noreferrer">here.</a>
        </p>
      </div>
    </header>
  );
}
