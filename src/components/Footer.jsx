import { HugeiconsIcon } from "@hugeicons/react";
import {
  File01Icon,
  InstagramIcon,
  Linkedin01Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import { profile } from "../data.js";

const links = [
  { label: "Instagram", href: profile.instagramUrl, icon: InstagramIcon },
  { label: "Twitter", href: profile.twitterUrl, icon: NewTwitterIcon },
  { label: "LinkedIn", href: profile.linkedinUrl, icon: Linkedin01Icon },
  { label: "Resume", href: profile.resumeUrl, icon: File01Icon },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <nav className="footer-links" aria-label="Social profiles and resume">
        {links.map(({ label, href, icon }) => (
          <a
            key={label}
            className="footer-link"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
          >
            <HugeiconsIcon
              icon={icon}
              size={20}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </a>
        ))}
      </nav>
    </footer>
  );
}
