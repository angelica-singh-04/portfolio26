import { useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { aboutExperience } from "../data.js";

export default function Experience() {
  // The grey background glides from row to row, as in the awards list.
  const [highlight, setHighlight] = useState(null); // { top, height, isActive, isJump }
  const show = ({ currentTarget: row }) =>
    setHighlight((now) => ({
      top: row.offsetTop,
      height: row.offsetHeight,
      isActive: true,
      isJump: !now?.isActive,
    }));
  const hide = () => setHighlight((now) => now && { ...now, isActive: false });

  return (
    <section className="about-section" aria-labelledby="about-experience-heading">
      <h2 id="about-experience-heading">experience</h2>
      <div className={`experience${highlight?.isActive ? " is-active" : ""}`}>
        <span
          className={`row-highlight${highlight?.isJump ? " is-jump" : ""}`}
          style={highlight ? { height: highlight.height, transform: `translateY(${highlight.top}px)` } : undefined}
          aria-hidden="true"
        />
        <ul className="experience-list" onPointerLeave={hide}>
          {aboutExperience.map(({ company, logo, website, role, period, summary }) => (
            <li
              className="experience-item"
              key={company}
              onPointerEnter={(event) => { if (event.pointerType !== "touch") show(event); }}
              onFocus={(event) => { if (event.target.matches(":focus-visible")) show(event); }}
              onBlur={hide}
            >
              <img className="experience-logo" src={logo} alt="" />
              <div className="experience-head">
                <h3>
                  {website ? (
                    <a href={`https://${website}`} target="_blank" rel="noopener noreferrer">{company}</a>
                  ) : company}
                </h3>
                <span className="experience-role">{role}</span>
                <span className="experience-line" aria-hidden="true" />
                <span className="experience-period">{period}</span>
                {website && (
                  <span className="experience-arrow" aria-hidden="true"><ArrowUpRight size={13} weight="bold" /></span>
                )}
              </div>
              <p>{summary}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
