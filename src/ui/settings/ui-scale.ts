import { createSignal } from "solid-js";

const STORAGE_KEY = "smicrodb-ui-scale";
const SCALE_MIN = 50;
const SCALE_MAX = 150;
const SCALE_DEFAULT = 100;
const SCALE_STEP = 10;

function getInitialScale(): number {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const val = parseInt(stored, 10);
    if (val >= SCALE_MIN && val <= SCALE_MAX) return val;
  }
  return SCALE_DEFAULT;
}

const [uiScale, setUiScaleSignal] = createSignal(getInitialScale());

function applyScale(percent: number) {
  const root = document.getElementById("root");
  if (!root) return;
  const scale = percent / 100;
  root.style.transform = `scale(${scale})`;
  root.style.transformOrigin = "top left";
  root.style.width = `${100 / scale}%`;
  root.style.height = `${100 / scale}%`;
}

applyScale(getInitialScale());

export function useUIScale() {
  function set(percent: number) {
    const clamped = Math.max(SCALE_MIN, Math.min(SCALE_MAX, percent));
    setUiScaleSignal(clamped);
    applyScale(clamped);
    localStorage.setItem(STORAGE_KEY, String(clamped));
  }

  function increase() {
    set(uiScale() + SCALE_STEP);
  }

  function decrease() {
    set(uiScale() - SCALE_STEP);
  }

  function reset() {
    set(SCALE_DEFAULT);
  }

  return { uiScale, set, increase, decrease, reset, SCALE_MIN, SCALE_MAX };
}
