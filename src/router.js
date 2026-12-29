import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { projects } from "./data.js";
import { followPath, getTheme, skipThemeFade } from "./theme.js";

// Moves between the site's own pages without reloading, so the old page can fade
// smoothly into the new one. Plain <a href="/about"> links work as they are.

const projectRouteAliases = {
  "/work/avelia": "/work/airly",
  "/work/zomato": "/work/zomato-meal-planner",
};
const IMAGE_WAIT_MS = 80;
const START_LIMIT_MS = 300;
const SCROLL_KEY = "scroll-positions";

const cleanPath = (pathname) => pathname.replace(/\/+$/, "") || "/";

export const findProject = (path) =>
  projects.find((project) => project.url === (projectRouteAliases[path] || path));

const isPage = (path) =>
  ["/", "/christmas", "/about", "/writing", "/work"].includes(path) || Boolean(findProject(path));

// ---------- Scroll position of every visited page, for back and forward ----------
function readPositions() {
  try { return JSON.parse(sessionStorage.getItem(SCROLL_KEY)) || {}; } catch { return {}; }
}
function savePosition(key) {
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ ...readPositions(), [key]: window.scrollY }));
  } catch { /* storage unavailable: pages simply open at the top */ }
}
const newKey = () => Math.random().toString(36).slice(2);

// Give the images on screen a brief moment to be ready, so they don't pop in mid-fade.
function visibleImagesReady() {
  const images = [...document.images].filter((image) => {
    const box = image.getBoundingClientRect();
    return box.width > 0 && box.top < window.innerHeight && box.bottom > 0;
  });
  return Promise.race([
    Promise.allSettled(images.map((image) => image.decode())),
    new Promise((resolve) => { setTimeout(resolve, IMAGE_WAIT_MS); }),
  ]);
}

// Opens a page from code, with a plain cross-fade. `keepFooter` leaves the footer where it is
// on the screen, instead of starting at the top.
let openPage = () => {};
export const goTo = (path, options) => openPage(path, options);

export function usePath() {
  const [path, setPath] = useState(() => cleanPath(window.location.pathname));

  useEffect(() => {
    let key = window.history.state?.key;
    if (!key) {
      key = newKey();
      window.history.replaceState({ key }, "");
    }
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: readPositions()[key] || 0, behavior: "instant" });

    let running = null; // the fade in progress, if any
    let interrupted = false; // the button went down during a fade

    function show(nextPath, top, animate, { isThemeSwitch = false, keepFooter = false } = {}) {
      const root = document.documentElement;
      const render = () => {
        const fromBottom = root.scrollHeight - window.scrollY;
        flushSync(() => {
          followPath(nextPath);
          setPath(nextPath);
        });
        window.scrollTo({ top: keepFooter ? root.scrollHeight - fromBottom : top, behavior: "instant" });
      };
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!animate || reduceMotion || !document.startViewTransition) return render();
      root.classList.toggle("theme-switching", isThemeSwitch);
      const transition = document.startViewTransition(() => {
        clearTimeout(giveUp);
        render();
        return visibleImagesReady();
      });
      // On a busy computer the animation may not start in time: switch without it.
      const giveUp = setTimeout(() => transition.skipTransition(), START_LIMIT_MS);
      transition.ready.catch(() => {}); // skipped transitions are fine
      running = transition;
      transition.finished.finally(() => {
        if (running !== transition) return;
        running = null;
        root.classList.remove("theme-switching");
      });
    }

    openPage = (nextPath, { keepFooter } = {}) => {
      savePosition(key);
      key = newKey();
      window.history.pushState({ key }, "", nextPath);
      show(nextPath, 0, true, { isThemeSwitch: true, keepFooter });
    };

    // Browsers ignore clicks during a fade. End it at once and pass the click on
    // to whatever is under the pointer, so quick visitors never have to wait.
    function onPointerDown() {
      interrupted = skipThemeFade() || Boolean(running);
      running?.skipTransition();
    }

    function onClick(event) {
      if (interrupted && event.target === document.documentElement) {
        interrupted = false;
        const target = document.elementFromPoint(event.clientX, event.clientY);
        target?.closest("a, button")?.click();
        return;
      }
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
      // "Go home" leads back to the Christmas home page while that theme is on.
      if (url.origin === window.location.origin && url.pathname === "/" && getTheme() === "christmas") url.pathname = "/christmas";
      const nextPath = cleanPath(url.pathname);
      if (url.origin !== window.location.origin || url.hash || !isPage(nextPath)) return;

      event.preventDefault();
      savePosition(key);
      key = newKey();
      window.history.pushState({ key }, "", url);
      show(nextPath, 0, true);
    }

    function onPopState(event) {
      savePosition(key);
      key = event.state?.key || newKey();
      if (!event.state?.key) window.history.replaceState({ key }, "");
      // Some phones already animate the swipe back; don't animate it twice.
      show(cleanPath(window.location.pathname), readPositions()[key] || 0, !event.hasUAVisualTransition);
    }

    const onPageHide = () => savePosition(key);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  return path;
}
