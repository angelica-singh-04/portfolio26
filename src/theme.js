import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "theme"; // light or dark, remembered for the next visit
const CHRISTMAS_KEY = "christmas"; // on while someone browses on from /christmas, forgotten with the tab
const listeners = new Set();

// The Christmas scene plays its story once after the page loads, and each time it is switched on.
export const christmasStory = { isDue: true };

const toMode = (value) => (value === "dark" ? "dark" : "light");

let mode = "light"; // what the visitor chose, also while Christmas is on
try { mode = toMode(localStorage.getItem(STORAGE_KEY)); } catch { /* storage unavailable */ }

// index.html applies the theme before the first paint; this reads it back.
// "christmas" is the third theme, at /christmas: dark colours with the illustrated scene.
export function getTheme() {
  const { theme, season } = document.documentElement.dataset;
  return season === "christmas" ? "christmas" : toMode(theme);
}

function setTheme(next) {
  const { dataset } = document.documentElement;
  dataset.theme = next === "light" ? "light" : "dark";
  if (next === "christmas") dataset.season = "christmas";
  else delete dataset.season;
  try {
    if (next === "christmas") sessionStorage.setItem(CHRISTMAS_KEY, "on");
    else sessionStorage.removeItem(CHRISTMAS_KEY);
  } catch { /* storage unavailable */ }
  listeners.forEach((listener) => listener());
}

export function saveMode(next) {
  mode = next;
  try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode: lasts for this page only */ }
}

// Christmas starts at /christmas and ends at the normal home page. On the pages in between
// the theme stays as it is. Called by the router on every page change.
export function followPath(path) {
  const isOn = getTheme() === "christmas";
  if (path === "/christmas" && !isOn) {
    christmasStory.isDue = true;
    setTheme("christmas");
  } else if (path === "/" && isOn) setTheme(mode);
}

// Follow a change made in another tab.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  mode = toMode(event.newValue);
  if (getTheme() !== "christmas") setTheme(mode);
});

let running = null; // the fade in progress, if any

// End a theme fade at once. Tells whether there was one (see onPointerDown in router.js).
export function skipThemeFade() {
  running?.skipTransition();
  return Boolean(running);
}

// Show the saved mode without leaving the page.
export function showMode() {
  const root = document.documentElement;
  const apply = () => flushSync(() => setTheme(mode));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) return apply();

  // Cross-fade the whole page instead of every colour changing on its own.
  root.classList.add("theme-switching");
  const transition = document.startViewTransition(apply);
  running = transition;
  transition.ready.catch(() => {}); // a second click skips the first fade
  transition.finished.finally(() => {
    if (running !== transition) return;
    running = null;
    root.classList.remove("theme-switching");
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
