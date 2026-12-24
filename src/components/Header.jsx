import { introCompanies, profile } from "../data.js";
import { useCompanyPopover } from "./CompanyPopover.jsx";
import SocialLogo, { socialLogos } from "./SocialLogo.jsx";

function CompanyMention({ company, isActive, onOpen, onClose }) {
  return (
    <button
      type="button"
      className={`hero-company-button${isActive ? " is-active" : ""}`}
      aria-haspopup="dialog"
      aria-expanded={isActive}
      aria-controls="company-popover"
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") onOpen(company, event.currentTarget);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") onClose();
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) onOpen(company, event.currentTarget, 0);
      }}
      onBlur={() => onClose()}
      onClick={(event) => {
        if (!window.matchMedia("(hover: none)").matches) return;
        if (isActive) onClose(0);
        else onOpen(company, event.currentTarget, 0);
      }}
    >
      {company.name}
    </button>
  );
}

export default function Header() {
  const { activeId, open, close, preload, card } = useCompanyPopover(introCompanies);

  const socialLinks = [
    { id: "medium", label: "Medium", href: profile.mediumUrl },
    { id: "behance", label: "Behance", href: profile.behanceUrl },
    { id: "x", label: "X", href: profile.twitterUrl },
    { id: "linkedin", label: "LinkedIn", href: profile.linkedinUrl },
    { id: "resume", label: "Resume", href: profile.resumeUrl },
  ];

  const companyMention = (id) => {
    const company = introCompanies.find((item) => item.id === id);
    return (
      <CompanyMention
        key={company.id}
        company={company}
        isActive={activeId === company.id}
        onOpen={open}
        onClose={close}
      />
    );
  };

  return (
    <>
      {/* Stays at the top of the screen while the page scrolls */}
      <header className="hero-section hero-top">
        <div className="hero-identity">
          <h1 className="hero-name">Angelica</h1>
          <p className="hero-role">Product Designer</p>
        </div>
        <nav className="hero-social-links" aria-label="Social links">
          {socialLinks.map(({ id, label, href }) => (
            <a
              className="hero-social-link"
              href={href}
              key={id}
              aria-label={label}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="hero-social-tooltip" aria-hidden="true">{label}</span>
              <span
                className="hero-social-tile"
                style={{ backgroundColor: socialLogos[id].background, color: socialLogos[id].color }}
              >
                <SocialLogo id={id} />
              </span>
            </a>
          ))}
        </nav>
      </header>

      <div className="hero-section hero-copy" onPointerEnter={preload}>
        <p>
          Recently completed my Product Design internship at {companyMention("rapido")}. Before that, I shaped intuitive
          observability workflows for {companyMention("parseable")}, built workflows for{" "}
          {companyMention("rapsora")} and {companyMention("trudev")}, crafted gaming experiences at{" "}
          {companyMention("lazy-trunk")}, designed AI-powered products at{" "}
          {companyMention("artizence")}, and worked on AI-driven travel experiences at{" "}
          {companyMention("wandergenie")}.
        </p>
        <p>
          I&apos;m a product designer based in Bangalore, India with 2+ years of experience across B2B SaaS,
          AI-powered products, and G2C platforms. More{" "}
          <a className="hero-link hero-link-bold" href="/about">about me</a> :)
        </p>
        <p>
          Open to work on your project, drop a mail{" "}
          <a className="hero-link hero-link-bold" href="https://mail.google.com/mail/?view=cm&fs=1&to=angelicasingh2004@gmail.com"
  target="_blank"
  rel="noopener noreferrer">here</a>.
        </p>
      </div>
      {card}
    </>
  );
}
