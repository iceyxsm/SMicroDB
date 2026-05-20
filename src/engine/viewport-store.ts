import { createSignal } from "solid-js";
import type { Viewport } from "@core/types";

const STORAGE_KEY = "smicrodb-viewport";
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 2;
const ZOOM_DEFAULT = 1;

function loadViewport(): Viewport {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored);
    return {
      offset: parsed.offset ?? { x: 0, y: 0 },
      zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, parsed.zoom ?? ZOOM_DEFAULT)),
    };
  }
  return { offset: { x: 0, y: 0 }, zoom: ZOOM_DEFAULT };
}

function saveViewport(v: Viewport) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
}

const [viewport, setViewportSignal] = createSignal<Viewport>(loadViewport());

export const viewportStore = {
  get viewport() {
    return viewport();
  },

  get zoomPercent() {
    return Math.round(viewport().zoom * 100);
  },

  setZoom(zoom: number) {
    const clamped = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom));
    const v = { ...viewport(), zoom: clamped };
    setViewportSignal(v);
    saveViewport(v);
  },

  setOffset(x: number, y: number) {
    const v = { ...viewport(), offset: { x, y } };
    setViewportSignal(v);
    saveViewport(v);
  },

  pan(dx: number, dy: number) {
    const v = viewport();
    const next = { ...v, offset: { x: v.offset.x + dx, y: v.offset.y + dy } };
    setViewportSignal(next);
    saveViewport(next);
  },

  zoomBy(factor: number) {
    const v = viewport();
    const newZoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.zoom * factor));
    const next = { ...v, zoom: newZoom };
    setViewportSignal(next);
    saveViewport(next);
  },

  reset() {
    const v = { offset: { x: 0, y: 0 }, zoom: ZOOM_DEFAULT };
    setViewportSignal(v);
    saveViewport(v);
  },

  ZOOM_MIN,
  ZOOM_MAX,
} as const;
