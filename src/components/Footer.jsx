import {
  BehanceLogo,
  EnvelopeSimple,
  FilePdf,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
} from "@phosphor-icons/react";
import { profile } from "../data.js";
import { useEffect, useState } from "react";

const links = [
  { label: "Instagram", href: profile.instagramUrl, icon: InstagramLogo },
  { label: "Twitter", href: profile.twitterUrl, icon: XLogo },
  { label: "LinkedIn", href: profile.linkedinUrl, icon: LinkedinLogo },
  { label: "Resume", href: profile.resumeUrl, icon: FilePdf },
];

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
  return (
    <footer className="site-footer">
      <nav className="footer-links" aria-label="Social profiles and resume">
        {links.map(({ label, href, icon: Icon }) => (
          <a
            key={label}
            className="footer-link"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
          >
            <Icon size={20} weight="regular" aria-hidden="true" />
          </a>
        ))}
      </nav>
    </footer>
  );
}
