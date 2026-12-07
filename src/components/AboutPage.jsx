import { aboutAwardsAndCertificates, aboutTools, introCompanies } from "../data.js";
import { playClick } from "../sound.js";

function renderBold(text) {
  return text.split("**").map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

export default function AboutPage() {
  return (
    <main className="about-page" onClick={playClick}>
      <nav className="work-breadcrumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">›</span>
        <span aria-current="page">About</span>
      </nav>

      <h1>About me</h1>
      <p className="about-intro">
        I&apos;m a product designer based in India, with 3 years of experience across B2B SaaS,
        AI-powered products, and G2C platforms.
      </p>

      <section className="about-section">
        <h2>Tools</h2>
        <ul className="about-tools">
          {aboutTools.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
      </section>

      <section className="about-section">
        <h2>Experience</h2>
        <div className="about-experience-list">
          {introCompanies.map((company) => (
            <article className="about-experience-item" key={company.id}>
              <img src={company.logo} alt="" />
              <h3>{company.name}</h3>
              <div>
                <span className="about-experience-meta">{company.role}</span>
                <span className="about-experience-meta"> · {company.duration}</span>
                <p>{renderBold(company.points[0])}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2>Awards &amp; Certificates</h2>
        <div className="about-experience-list">
          {aboutAwardsAndCertificates.map((award, index) => (
            <article key={`${award.title}-${index}`}>
              <h3>{award.title}</h3>
              <p className="about-award-placeholder">{award.issuer} · {award.year}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
