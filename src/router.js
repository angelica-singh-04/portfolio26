import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { projects } from "./data.js";

// Moves between the site's own pages without reloading, so the old page can fade
// smoothly into the new one. Plain <a href="/about"> links work as they are.

const projectRouteAliases = {
  "/work/avelia": "/work/airly",
  "/work/zomato": "/work/zomato-meal-planner",
};
const IMAGE_WAIT_MS = 80;
const SCROLL_KEY = "scroll-positions";

const cleanPath = (pathname) => pathname.replace(/\/+$/, "") || "/";

export const findProject = (path) =>
  projects.find((project) => project.url === (projectRouteAliases[path] || path));

const isPage = (path) =>
  ["/", "/about", "/writing", "/work"].includes(path) || Boolean(findProject(path));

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

    function show(nextPath, top, animate) {
      const render = () => {
        flushSync(() => setPath(nextPath));
        window.scrollTo({ top, behavior: "instant" });
      };
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!animate || reduceMotion || !document.startViewTransition) return render();
      document.startViewTransition(() => {
        render();
        return visibleImagesReady();
      });
    }

    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.("a[href]");
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href);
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
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  return path;
}
