// A soft tick when something clickable is clicked, and an even softer one when the mouse reaches something
// that reacts to it.
const CLICK_VOLUME = 0.1; // 0 is silent, 1 is as loud as the file itself
const HOVER_VOLUME = 0.4; // this file is very quiet, so it still ends up softer than the click
const SILENT_START = 0.026; // seconds of silence at the start of both files, skipped
const SETTLE_MS = 70; // the mouse has to stay this long, so things it only passes stay silent
const HOVER_GAP_MS = 180; // the least time between two hover sounds
const FADE = 0.012; // seconds: hover sounds start softly, and end softly when the next one starts

// Whole rows count as one thing, including the links and cards in them.
const ROWS = ".experience-item, .awards-row, .art-word, .work-gallery-card, .xmas-star";
const CONTROLS = 'a[href], button:not(:disabled, [aria-disabled="true"])';
// Clickable, but not a link or a button
const ALSO_CLICKABLE = ".art-card, .testimonial-stack, .cs-zoom-view";
// These react to pointing. A tap opens them on phones, but a mouse click does nothing.
const HOVER_ONLY = ".hero-company-button, .about-tool-button, .awards-row";

const load = (name) => fetch(`/sounds/${name}.mp3`).then((response) => response.arrayBuffer()).catch(() => null);
const files = { click: load("click"), hover: load("hover") };
const sounds = {};
let context;

// Browsers only allow audio after the first click or key press. Getting ready as the
// button goes down means that first click is on time too.
function prepare() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  if (!context) {
    context = new AudioContext();
    for (const [name, file] of Object.entries(files)) {
      sounds[name] = file.then((data) => data && context.decodeAudioData(data)).catch(() => null);
    }
  }
  if (context.state !== "running") context.resume().catch(() => {});
}

let hoverGain; // the hover sound playing now; there is never more than one

async function play(name, volume) {
  const buffer = await sounds[name];
  if (!buffer) return;
  const now = context.currentTime;
  hoverGain?.gain.setTargetAtTime(0, now, FADE / 3);
  hoverGain = null;
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  if (name === "hover") {
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + FADE / 2);
    hoverGain = gain;
  } else {
    gain.gain.value = volume;
  }
  source.connect(gain).connect(context.destination);
  source.start(0, SILENT_START);
}

function onClick(event) {
  if (!event.isTrusted) return; // a click made by code
  const target = event.target.closest?.(`${CONTROLS}, ${ALSO_CLICKABLE}`);
  if (!target || (event.pointerType === "mouse" && target.matches(HOVER_ONLY))) return;
  clearTimeout(settling); // the click says enough
  prepare();
  if (context) play("click", CLICK_VOLUME);
}

let hovered = null;
let lastPlace = "";
let lastTime = 0;
let settling = 0;

function onPointerOver(event) {
  if (event.pointerType !== "mouse") return;
  const target = event.target.closest?.(ROWS) || event.target.closest?.(CONTROLS) || null;
  const place = `${event.clientX},${event.clientY}`;
  const isNew = target && target !== hovered;
  const hasMoved = place !== lastPlace; // when the page scrolls under a still mouse, it hasn't
  if (target !== hovered) clearTimeout(settling);
  hovered = target;
  lastPlace = place;
  if (!isNew || !hasMoved || event.buttons || context?.state !== "running") return;
  const wait = Math.max(SETTLE_MS, lastTime + HOVER_GAP_MS - performance.now());
  settling = setTimeout(() => {
    lastTime = performance.now();
    play("hover", HOVER_VOLUME);
  }, wait);
}

window.addEventListener("pointerdown", prepare, { passive: true });
window.addEventListener("keydown", prepare, { passive: true });
window.addEventListener("click", onClick, { capture: true });
window.addEventListener("pointerover", onPointerOver, { passive: true });
window.addEventListener("pointermove", (event) => { lastPlace = `${event.clientX},${event.clientY}`; }, { passive: true });
