import { createSignal } from "solid-js";
import type { Position, Viewport } from "@core/types";

const ZOOM_MIN = 0.1;
const ZOOM_MAX = 5;

export function useViewport() {
  const [viewport, setViewport] = createSignal<Viewport>({
    offset: { x: 0, y: 0 },
    zoom: 1,
  });

  function pan(dx: number, dy: number) {
    setViewport((v) => ({
      ...v,
      offset: { x: v.offset.x + dx, y: v.offset.y + dy },
    }));
  }

  function zoom(factor: number, center?: Position) {
    setViewport((v) => {
      const newZoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.zoom * factor));
      if (!center) return { ...v, zoom: newZoom };

      const scale = newZoom / v.zoom;
      return {
        zoom: newZoom,
        offset: {
          x: center.x - (center.x - v.offset.x) * scale,
          y: center.y - (center.y - v.offset.y) * scale,
        },
      };
    });
  }

  function reset() {
    setViewport({ offset: { x: 0, y: 0 }, zoom: 1 });
  }

  function screenToCanvas(screenPos: Position): Position {
    const v = viewport();
    return {
      x: (screenPos.x - v.offset.x) / v.zoom,
      y: (screenPos.y - v.offset.y) / v.zoom,
    };
  }

  return { viewport, pan, zoom, reset, screenToCanvas };
}
