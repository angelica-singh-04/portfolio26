import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

const STORAGE_KEY = "theme";

// index.html applies the saved theme before the first paint; this reads it back.
function getTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState(getTheme);

  // Follow a change made in another tab.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY) return;
      const next = event.newValue === "dark" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const next = getTheme() === "dark" ? "light" : "dark";
    const apply = () => {
      root.dataset.theme = next;
      flushSync(() => setTheme(next));
    };
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode: lasts for this page only */ }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduceMotion) return apply();

    // Cross-fade the whole page instead of every colour changing on its own.
    root.classList.add("theme-switching");
    const transition = document.startViewTransition(apply);
    transition.finished.finally(() => root.classList.remove("theme-switching"));
  }

  return { theme, toggleTheme };
}
