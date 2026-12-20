import { ArrowUpRight } from "@phosphor-icons/react";

function renderBold(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

export default function CompanyHoverContent({ company }) {
  return (
    <>
      <span className="hero-company-cover">
        {company.image && <img src={company.image} alt="" />}
      </span>
      <span className="hero-company-card-meta">
        <span className="hero-company-role">
          <img src={company.logo} alt="" />
          <strong>{company.role}</strong>
        </span>
        <span className="hero-company-date">{company.duration}</span>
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
