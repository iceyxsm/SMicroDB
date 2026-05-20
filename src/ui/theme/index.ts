import { createSignal } from "solid-js";

type Theme = "light" | "dark";

const STORAGE_KEY = "smicrodb-theme";

function getInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const initial = getInitialTheme();
document.documentElement.setAttribute("data-theme", initial);
const [theme, setThemeSignal] = createSignal<Theme>(initial);

export function useTheme() {
  function toggle() {
    const next = theme() === "light" ? "dark" : "light";
    setThemeSignal(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  function set(t: Theme) {
    setThemeSignal(t);
    document.documentElement.setAttribute("data-theme", t);
    localStorage.setItem(STORAGE_KEY, t);
  }

  return { theme, toggle, set };
}
