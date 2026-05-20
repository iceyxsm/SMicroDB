import { createSignal } from "solid-js";

const STORAGE_KEY = "smicrodb-max-open-tables";
const MIN_VALUE = 1;
const MAX_VALUE = 10;
const DEFAULT_VALUE = 1;

function getInitialValue(): number {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const val = parseInt(stored, 10);
    if (val >= MIN_VALUE && val <= MAX_VALUE) return val;
  }
  return DEFAULT_VALUE;
}

const [maxOpenTables, setMaxOpenTablesSignal] = createSignal(getInitialValue());

export function useMaxOpenTables() {
  function set(value: number) {
    const clamped = Math.max(MIN_VALUE, Math.min(MAX_VALUE, value));
    setMaxOpenTablesSignal(clamped);
    localStorage.setItem(STORAGE_KEY, String(clamped));
  }

  function increase() {
    set(maxOpenTables() + 1);
  }

  function decrease() {
    set(maxOpenTables() - 1);
  }

  function reset() {
    set(DEFAULT_VALUE);
  }

  return { maxOpenTables, set, increase, decrease, reset, MIN_VALUE, MAX_VALUE };
}
