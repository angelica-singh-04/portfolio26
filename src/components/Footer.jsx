import {
  FilePdf,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
} from "@phosphor-icons/react";
import { profile } from "../data.js";

const links = [
  { label: "Instagram", href: profile.instagramUrl, icon: InstagramLogo },
  { label: "Twitter", href: profile.twitterUrl, icon: XLogo },
  { label: "LinkedIn", href: profile.linkedinUrl, icon: LinkedinLogo },
  { label: "Resume", href: profile.resumeUrl, icon: FilePdf },
];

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
