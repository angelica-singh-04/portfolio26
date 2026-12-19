import { ArrowUpRight, List } from "@phosphor-icons/react";
import { writingEntries } from "../data.js";

function WritingEntries() {
  return (
    <ul className="homepage-writing-list">
      {writingEntries.map((entry) => {
        const content = (
          <>
            {entry.thumbnail ? (
              <img
                className="homepage-writing-thumbnail"
                src={entry.thumbnail}
                alt=""
                loading="lazy"
              />
            ) : (
              <span
                className="homepage-writing-thumbnail homepage-writing-thumbnail-empty"
                aria-hidden="true"
              />
            )}
            <span className="homepage-writing-line">
              <span className="homepage-writing-title">
                <span className="homepage-writing-text">{entry.title}</span>
                {entry.href && <ArrowUpRight className="hover-arrow" size={12} weight="bold" aria-hidden="true" />}
              </span>
              {entry.dateTime ? (
                <time className="homepage-writing-date" dateTime={entry.dateTime}>
                  {entry.date}
                </time>
              ) : (
                <span className="homepage-writing-date">{entry.date}</span>
              )}
            </span>
          </>
        );

        return (
          <li key={entry.id}>
            {entry.href ? (
              <a className="homepage-writing-entry" href={entry.href}>
                {content}
              </a>
            ) : (
              <div className="homepage-writing-entry" aria-disabled="true">
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Writing() {
  return (
    <section className="homepage-writing" aria-labelledby="homepage-writing-heading">
      <header className="homepage-writing-header">
        <h2 id="homepage-writing-heading">writing</h2>
        {/* <a
          className="homepage-writing-archive-link"
          href="/writing"
          aria-label="Open Writing archive"
        >
          <List size={20} weight="regular" aria-hidden="true" />
        </a> */}
      </header>
      <WritingEntries />
    </section>
  );
}

export function WritingArchive() {
  return (
    <div className="writing-archive-content">
      <header className="writing-archive-header">
        <h1>Writing</h1>
        <a href="/">go home</a>
      </header>
      <WritingEntries />
    </div>
  );
}
