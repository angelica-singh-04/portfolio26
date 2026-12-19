import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BehanceLogo,
  Blueprint,
  ChalkboardSimple,
  ChatCircleDots,
  EnvelopeSimple,
  Fire,
  FrameCorners,
  ImageSquare,
  LinkedinLogo,
  Notepad,
  PaintBrush,
  Path,
  PenNib,
  Play,
  Shapes,
  Sparkle,
  XLogo,
} from "@phosphor-icons/react";
import {
  aboutAwardsAndCertificates,
  aboutHoverCompanies,
  aboutPhotos,
  aboutTools,
  profile,
} from "../data.js";
import { artGalleries } from "../gallery.js";
import { playClick } from "../sound.js";
import ArtLightbox from "./ArtLightbox.jsx";
import ArtWord from "./ArtWord.jsx";
import CompanyHoverContent from "./CompanyHoverContent.jsx";
import Experience from "./Experience.jsx";
import PhotoBoard from "./PhotoBoard.jsx";

const toolIcons = {
  Figma: { Icon: Shapes },
  Framer: { Icon: FrameCorners },
  Miro: { Icon: ChalkboardSimple },
  Maze: { Icon: Path },
  Hotjar: { Icon: Fire },
  Zeplin: { Icon: Blueprint },
  Notion: { Icon: Notepad },
  "Adobe Illustrator": { Icon: PenNib },
  Photoshop: { Icon: ImageSquare },
  LottieFiles: { Icon: Play },
  Procreate: { Icon: PaintBrush },
  Claude: { Icon: Sparkle },
  ChatGPT: { Icon: ChatCircleDots },
};

const socialLinks = [
  { label: "Behance", href: profile.behanceUrl, Icon: BehanceLogo },
  { label: "LinkedIn", href: profile.linkedinUrl, Icon: LinkedinLogo },
  { label: "Email", href: `mailto:${profile.email}`, Icon: EnvelopeSimple },
  { label: "X", href: profile.twitterUrl, Icon: XLogo },
];

const studyParagraph =
  "I'm currently pursuing my **B.E.** in **Information Science** at **Dayananda Sagar College of Engineering (DSCE), Bangalore.** While my academic journey introduced me to the technical side of technology, I found myself drawn towards its creative side.";
const workParagraph =
  "Over the past 3 years, I've explored different corners of product design, working across **AI-powered products, B2B SaaS, G2C platforms, travel experiences,** and **gaming applications**.";

const hoverItems = aboutHoverCompanies.map((company) => ({
  id: `company-${company.id}`,
  name: company.company,
  company,
}));

function renderBold(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

function AboutHoverLink({
  item,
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
      className="about-hover-anchor"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") onOpen(item, event);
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
        className="about-hover-button"
        aria-haspopup="dialog"
        aria-expanded={isActive}
        aria-controls={isActive ? `about-card-${item.id}` : undefined}
        onFocus={(event) => {
          if (!window.matchMedia("(hover: none)").matches) onOpen(item, event);
        }}
        onClick={(event) => onToggle(item, event)}
      >
        {item.name}
      </button>
      {isActive && (
        <span
          ref={cardRef}
          id={`about-card-${item.id}`}
          className={`hero-company-card${isClosing ? " hero-company-card-closing" : ""}`}
          role="dialog"
          aria-label={`${item.name} details`}
          style={{
            left: `${cardPosition?.left ?? 0}px`,
            top: `${cardPosition?.top ?? 0}px`,
            visibility: cardPosition ? "visible" : "hidden",
          }}
        >
          <CompanyHoverContent company={item.company} />
        </span>
      )}
    </span>
  );
}

function getLocalTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

export default function AboutPage() {
  const [localTime, setLocalTime] = useState(getLocalTime);
  const [activePhotoId, setActivePhotoId] = useState(null);
  const [openGallery, setOpenGallery] = useState(null); // one large image: { gallery, index }
  const [board, setBoard] = useState(null); // all of them: { gallery, isClosing }
  const [activeInfoId, setActiveInfoId] = useState(null);
  const [cardPosition, setCardPosition] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const cardRef = useRef(null);
  const anchorRef = useRef(null);
  const closeTimerRef = useRef(null);
  const activePhoto = aboutPhotos.find((photo) => photo.id === activePhotoId);
  const activeInfoItem = hoverItems.find((item) => item.id === activeInfoId);

  useEffect(() => {
    const timer = window.setInterval(() => setLocalTime(getLocalTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);

  useEffect(() => {
    if (!activePhoto) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setActivePhotoId(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activePhoto]);

  function closeInfoCard() {
    if (activeInfoId === null || closeTimerRef.current !== null) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveInfoId(null);
      setCardPosition(null);
      setIsClosing(false);
      anchorRef.current = null;
      closeTimerRef.current = null;
    }, 180);
  }

  function openInfoCard(item, event) {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    anchorRef.current = event.currentTarget;
    setCardPosition(null);
    setIsClosing(false);
    setActiveInfoId(item.id);
  }

  function toggleInfoCard(item, event) {
    if (!window.matchMedia("(hover: none)").matches) return;
    if (activeInfoId === item.id) {
      closeInfoCard();
      return;
    }
    openInfoCard(item, event);
  }

  useLayoutEffect(() => {
    if (!activeInfoItem || !anchorRef.current || !cardRef.current) return;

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
  }, [activeInfoItem]);

  const closeGallery = useCallback(() => setOpenGallery(null), []);
  const hideBoard = useCallback(() => setBoard((now) => now && { ...now, isClosing: true }), []);
  const removeBoard = useCallback(() => setBoard(null), []);
  const openArt = (gallery, index) => {
    if (index !== null) return setOpenGallery({ gallery, index });
    // Clicking the same word again puts its board away.
    return setBoard((now) => ({ gallery, isClosing: now?.gallery === gallery && !now.isClosing }));
  };
  const artWord = (word, gallery) => (
    <ArtWord
      gallery={gallery}
      isExpanded={board?.gallery === gallery && !board.isClosing}
      onOpenGallery={openArt}
    >
      {word}
    </ArtWord>
  );

  const hoverLink = (id) => {
    const item = hoverItems.find((entry) => entry.id === id);
    return (
      <AboutHoverLink
        key={item.id}
        item={item}
        isActive={activeInfoId === item.id}
        cardPosition={cardPosition}
        cardRef={cardRef}
        isClosing={isClosing}
        onOpen={openInfoCard}
        onClose={closeInfoCard}
        onToggle={toggleInfoCard}
      />
    );
  };

  return (
    <main className="about-page" onClick={playClick}>
      <header className="about-header">
        <h1>About</h1>
        <a href="/">go home</a>
      </header>

      <div className="about-copy">
        <p>
          Hey, I&apos;m Angelica! A <strong className="about-role">Product Designer</strong>, visual
          thinker, and someone who&apos;s always curious about how things work.
        </p>
        <p>{renderBold(studyParagraph)}</p>
        <p>
          I&apos;ve been actively involved in design and tech communities like{" "}
          {hoverLink("company-point-blank")}, where I&apos;ve contributed to media and event
          branding, and {hoverLink("company-genesis")}, where I took on the role of{" "}
          <strong>Design Lead</strong>. I also led the design team at{" "}
          {hoverLink("company-flutter-kanpur")}, collaborating with developers and marketing on
          community initiatives.
        </p>
        <p>{renderBold(workParagraph)}</p>
        <p>
          Outside of screens, I {artWord("sketch", artGalleries.sketches)} with pen and paper,{" "}
          {artWord("paint", artGalleries.paintings)} on canvas,{" "}
          {artWord("illustrate", artGalleries.illustrations)}, and take{" "}
          {artWord("photographs", artGalleries.photographs)}. I&apos;ve always enjoyed experimenting
          with colours, compositions, textures, and visual storytelling.
        </p>
        {board && (
          <PhotoBoard
            key={board.gallery.title}
            gallery={board.gallery}
            isClosing={board.isClosing}
            onHide={hideBoard}
            onClosed={removeBoard}
          />
        )}
      </div>

      <div className="about-experience">
        <Experience />
      </div>

      <section className="about-section" aria-labelledby="about-tools-heading">
        <h2 id="about-tools-heading">tools</h2>
        <ul className="about-tools">
          {aboutTools.map((tool) => {
            const toolId = tool.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            const Icon = toolIcons[tool]?.Icon;

            return (
              <li className="about-tool-item" key={tool}>
                <button
                  type="button"
                  className="about-tool-button"
                  aria-label={tool}
                  aria-describedby={`about-tool-${toolId}`}
                >
                  <Icon size={18} weight="regular" aria-hidden="true" />
                </button>
                <span
                  className="about-tool-tooltip"
                  id={`about-tool-${toolId}`}
                  role="tooltip"
                >
                  {tool}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="about-section" aria-labelledby="about-awards-heading">
        <h2 id="about-awards-heading">awards &amp; certificates</h2>
        <ul className="about-editorial-list">
          {aboutAwardsAndCertificates.map((award, index) => {
            const title = (
              <>
                <strong className="about-award-label">{award.achievement}</strong>
                <span> — {award.title}</span>
              </>
            );

            return (
              <li className="about-editorial-row" key={`${award.title}-${index}`}>
                {award.href ? (
                  <a className="about-editorial-title" href={award.href}>{title}</a>
                ) : (
                  <span className="about-editorial-title">{title}</span>
                )}
                <span className="about-editorial-dots" aria-hidden="true" />
                <span className="about-editorial-date">{award.date}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="about-section" aria-labelledby="about-offline-heading">
        <h2 id="about-offline-heading">offline world</h2>
        <div className="about-photo-grid">
          {aboutPhotos.map((photo) => (
            <button
              className="about-photo-button"
              type="button"
              key={photo.id}
              aria-label={`Open ${photo.alt}`}
              onClick={() => setActivePhotoId(photo.id)}
            >
              {photo.src ? (
                <img src={photo.src} alt="" loading="lazy" />
              ) : (
                <span className="about-photo-placeholder" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </section>

      <footer className="about-footer">
        <nav className="about-social-links" aria-label="Social links">
          {socialLinks.map(({ label, href, Icon }) => (
            <a
              className="about-social-link"
              href={href}
              key={label}
              aria-label={label}
              target={label === "Email" ? undefined : "_blank"}
              rel={label === "Email" ? undefined : "noopener noreferrer"}
            >
              <Icon size={16} weight="regular" aria-hidden="true" />
            </a>
          ))}
        </nav>
        <time className="about-local-time" aria-label={`Current local time in India: ${localTime}`}>
          IST {localTime}
        </time>
      </footer>

      {openGallery && (
        <ArtLightbox gallery={openGallery.gallery} startIndex={openGallery.index} onClose={closeGallery} />
      )}

      {activePhoto && (
        <div
          className="about-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={() => setActivePhotoId(null)}
        >
          <div className="about-lightbox-content" onClick={(event) => event.stopPropagation()}>
            <button
              className="about-lightbox-close"
              type="button"
              aria-label="Close photo preview"
              onClick={() => setActivePhotoId(null)}
            >
              ×
            </button>
            {activePhoto.src ? (
              <img src={activePhoto.src} alt={activePhoto.alt} />
            ) : (
              <span className="about-lightbox-placeholder" role="img" aria-label={activePhoto.alt} />
            )}
            <p>{activePhoto.alt}</p>
          </div>
        </div>
      )}
    </main>
  );
}
