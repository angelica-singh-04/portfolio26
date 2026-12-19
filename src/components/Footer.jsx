import {
  BehanceLogo,
  EnvelopeSimple,
  LinkedinLogo,
  Moon,
  SunDim,
  XLogo,
} from "@phosphor-icons/react";
import { profile } from "../data.js";
import { useTheme } from "../theme.js";
import { useEffect, useState } from "react";

const projectLinks = [
  { label: "Behance", href: profile.behanceUrl, icon: BehanceLogo },
  { label: "LinkedIn", href: profile.linkedinUrl, icon: LinkedinLogo },
  { label: "Email", href: `mailto:${profile.email}`, icon: EnvelopeSimple },
  { label: "X", href: profile.twitterUrl, icon: XLogo },
];

export function ProjectDetailFooter() {
  const [localTime, setLocalTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setLocalTime(new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date()));
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <footer className="about-footer project-detail-footer">
      <nav className="about-social-links" aria-label="Social links">
        {projectLinks.map(({ label, href, icon: Icon }) => (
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
  );
}

export default function Footer() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const Icon = isDark ? Moon : SunDim;

  return (
    <footer className="site-footer">
      <small className="site-footer-copy">© 2026 Angelica Singh</small>
      <button
        type="button"
        className="theme-toggle"
        aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
        onClick={toggleTheme}
      >
        <Icon size={20} aria-hidden="true" />
      </button>
    </footer>
  );
}
