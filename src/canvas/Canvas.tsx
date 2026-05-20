import { type Component, createSignal } from "solid-js";
import type { Viewport } from "@core/types";

const ZOOM_MIN = 0.1;
const ZOOM_MAX = 5;
const ZOOM_IN_FACTOR = 1.1;
const ZOOM_OUT_FACTOR = 0.9;

const Canvas: Component = () => {
  const [viewport, setViewport] = createSignal<Viewport>({
    offset: { x: 0, y: 0 },
    zoom: 1,
  });

  const handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey) {
      const delta = e.deltaY > 0 ? ZOOM_OUT_FACTOR : ZOOM_IN_FACTOR;
      setViewport((v) => ({
        ...v,
        zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, v.zoom * delta)),
      }));
    } else {
      setViewport((v) => ({
        ...v,
        offset: { x: v.offset.x - e.deltaX, y: v.offset.y - e.deltaY },
      }));
    }
  };

  return (
    <div
      class="canvas"
      onWheel={handleWheel}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "var(--color-bg)",
        cursor: "grab",
      }}
    >
      <div
        class="canvas-viewport"
        style={{
          transform: `translate(${viewport().offset.x}px, ${viewport().offset.y}px) scale(${viewport().zoom})`,
          "transform-origin": "0 0",
          position: "absolute",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
};

export default Canvas;
