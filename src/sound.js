import { play } from "cuelume";

// Sounds from Cuelume: a soft wooden tick when the mouse reaches something clickable,
// and a crisp mechanical tap when it is clicked. The gallery tabs click like a switch instead.
// Anything that can't be clicked stays silent.
// Other sounds to pick from: https://github.com/danielwh2/cuelume#cues
const HOVER = { sound: "select", volume: 0.35, emphasis: "subtle" }; // volume: 0 is silent, 1 is full
const CLICK = { sound: "tap", theme: "mech", volume: 0.7 };
const TAB_CLICK = { sound: "toggle", theme: "mech", volume: 0.7 }; // the tabs in the work gallery

const SETTLE_MS = 50; // the mouse has to stay this long, so things it only passes stay silent
const HOVER_GAP_MS = 120; // the least time between two hover sounds

const CLICKABLE = [
  "a[href]",
  'button:not(:disabled, [aria-disabled="true"])',
  // Clickable, but not a link or a button
  ".art-card, .testimonial-stack, .cs-zoom-view",
].join(", ");
// Buttons that only show a preview when pointed at: clicking them with a mouse leads nowhere.
// On phones a tap opens the preview, so there they do get the click sound.
const PREVIEW_ONLY = ".hero-company-button, .about-hover-anchor .about-hover-button, .about-tool-button, .awards-row";
const TAB = ".work-gallery-tab";
const ALREADY_OPEN = `${TAB}.is-active`; // clicking it again changes nothing

function findClickable(target, isMouse) {
  const found = target.closest?.(CLICKABLE);
  if (!found || found.matches(ALREADY_OPEN) || (isMouse && found.matches(PREVIEW_ONLY))) return null;
  return found;
}

const playSound = ({ sound, ...options }, extra) => play(sound, { ...options, ...extra });

let hovered = null;
let lastPlace = "";
let lastTime = 0;
let settling = 0;

function onPointerOver(event) {
  if (event.pointerType !== "mouse") return;
  const target = findClickable(event.target, true);
  const place = `${event.clientX},${event.clientY}`;
  const hasMoved = place !== lastPlace; // when the page scrolls under a still mouse, it hasn't
  lastPlace = place;
  if (target === hovered) return;
  clearTimeout(settling);
  hovered = target;
  if (!target || !hasMoved || event.buttons) return;
  const wait = Math.max(SETTLE_MS, lastTime + HOVER_GAP_MS - performance.now());
  settling = setTimeout(() => {
    lastTime = performance.now();
    playSound(HOVER);
  }, wait);
}

function onClick(event) {
  // Keyboard clicks have no pointer type. Neither do the clicks router.js passes on after a fade.
  const input = event.pointerType || (event.isTrusted ? "keyboard" : "mouse");
  const target = findClickable(event.target, input === "mouse");
  if (!target) return;
  clearTimeout(settling); // the click says enough
  playSound(target.matches(TAB) ? TAB_CLICK : CLICK, { input });
}

window.addEventListener("pointerover", onPointerOver, { passive: true });
window.addEventListener("pointermove", (event) => { lastPlace = `${event.clientX},${event.clientY}`; }, { passive: true });
document.documentElement.addEventListener("pointerleave", () => { clearTimeout(settling); hovered = null; });
// Capture: hears the click before the page reacts to it.
window.addEventListener("click", onClick, { capture: true });
