import {
  BehanceLogo,
  EnvelopeSimple,
  LinkedinLogo,
  Moon,
  SunDim,
  TreeEvergreen,
  XLogo,
} from "@phosphor-icons/react";
import { loadChristmasArt } from "../christmas/layout.js";
import { profile } from "../data.js";
import { goTo } from "../router.js";
import { saveMode, showMode, useTheme } from "../theme.js";
import { useEffect, useRef, useState } from "react";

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

const ART_WAIT_MS = 2500; // on a slow connection, open the scene without waiting longer

// Leave Christmas for the saved mode. Its home page has its own address, other pages just change colour.
function showSavedMode() {
  if (/^\/christmas\/?$/.test(window.location.pathname)) goTo("/", { keepFooter: true });
  else showMode();
}

// The third theme. It lives at /christmas, with the scene at the top (ChristmasScene.jsx).
function ChristmasToggle({ isOn }) {
  const isLoading = useRef(false);

  async function toggle() {
    if (isOn) return showSavedMode();
    if (isLoading.current) return;
    isLoading.current = true;
    await Promise.race([loadChristmasArt(), new Promise((done) => { setTimeout(done, ART_WAIT_MS); })]);
    isLoading.current = false;
    goTo("/christmas");
  }

  return (
    <button
      type="button"
      className="theme-toggle christmas-toggle"
      aria-label="Christmas theme"
      aria-pressed={isOn}
      onPointerEnter={loadChristmasArt}
      onFocus={loadChristmasArt}
      onClick={toggle}
    >
      <TreeEvergreen size={20} weight={isOn ? "fill" : "regular"} aria-hidden="true" />
    </button>
  );
}

export default function Footer() {
  const theme = useTheme();
  const isDark = theme !== "light";
  const Icon = isDark ? Moon : SunDim;

  return (
    <footer className="site-footer">
      <small className="site-footer-copy">© 2026 Angelica Singh</small>
      <ChristmasToggle isOn={theme === "christmas"} />
      <button
        type="button"
        className="theme-toggle"
        aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
        onClick={() => {
          saveMode(isDark ? "light" : "dark");
          showSavedMode();
        }}
      >
        <Icon size={20} aria-hidden="true" />
      </button>
    </footer>
  );
}
