import { ArrowUpRight } from "@phosphor-icons/react";

function renderBold(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

// Short dates for these hover cards only, e.g. "March – May 2026" becomes "Mar-May'26",
// "November 2024 – January 2025" becomes "Nov'24-Jan'25" and "Present" stays as it is.
export function shortDuration(text) {
  const parts = text.split(/\s*[–—-]\s*/).map((part) => {
    const [, month, year] = part.trim().match(/^([A-Za-z]+)\s*(\d{4})?$/) || [];
    return { month: month === "Present" ? month : month?.slice(0, 3), year: year?.slice(2) };
  });
  if (parts.some((part) => !part.month)) return text;
  const [start, end] = parts;
  if (!end) return start.year ? `${start.month}'${start.year}` : start.month;
  if (end.month === "Present") return `${start.month}'${start.year}-Present`;
  const startYear = start.year || end.year;
  return startYear === end.year
    ? `${start.month}-${end.month}'${end.year}`
    : `${start.month}'${startYear}-${end.month}'${end.year}`;
}

export default function CompanyHoverContent({ company }) {
  return (
    <>
      <span className="hero-company-cover">
        {company.image && <img className={company.imageDark ? "hero-company-cover-light" : undefined} src={company.image} alt="" />}
        {company.imageDark && <img className="hero-company-cover-dark" src={company.imageDark} alt="" loading="lazy" />}
      </span>
      <span className="hero-company-card-meta">
        <span className="hero-company-role">
          <img src={company.logo} alt="" />
          <strong>{company.role}</strong>
        </span>
        <span className="hero-company-date">{shortDuration(company.duration)}</span>
      </span>
      <span className="hero-company-description">
        {renderBold(company.points[0])}
      </span>
      {company.website && (
        <span className="hero-company-visit">
          <a
            className="hero-company-link"
            href={`https://${company.website}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{company.website}</span>
            <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
          </a>
        </span>
      )}
    </>
  );
}
