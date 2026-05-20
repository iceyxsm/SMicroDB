import { type Component, createSignal } from "solid-js";
import type { Viewport } from "@core/types";

const ZOOM_MIN = 0.1;
const ZOOM_MAX = 5;
const ZOOM_IN_FACTOR = 1.1;
const ZOOM_OUT_FACTOR = 0.9;
const GRID_SIZE = 20;

interface CanvasProps {
  showGrid?: boolean;
}

const Canvas: Component<CanvasProps> = (props) => {
  const [viewport, setViewport] = createSignal<Viewport>({
    offset: { x: 0, y: 0 },
    zoom: 1,
  });
  const [isPanning, setIsPanning] = createSignal(false);
  const [panStart, setPanStart] = createSignal({ x: 0, y: 0 });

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

  const handlePointerDown = (e: PointerEvent) => {
    setIsPanning(true);
    setPanStart({ x: e.clientX - viewport().offset.x, y: e.clientY - viewport().offset.y });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!isPanning()) return;
    setViewport((v) => ({
      ...v,
      offset: { x: e.clientX - panStart().x, y: e.clientY - panStart().y },
    }));
  };

  const handlePointerUp = () => {
    setIsPanning(false);
  };

  const gridStyle = () => {
    if (props.showGrid === false) return {};
    const v = viewport();
    return {
      "background-image": `radial-gradient(circle, var(--color-dots) 1px, transparent 1px)`,
      "background-size": `${GRID_SIZE * v.zoom}px ${GRID_SIZE * v.zoom}px`,
      "background-position": `${v.offset.x}px ${v.offset.y}px`,
    };
  };

  return (
    <div
      class="canvas"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "var(--color-bg)",
        cursor: isPanning() ? "grabbing" : "grab",
        ...gridStyle(),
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
          "pointer-events": "none",
        }}
      />
    </div>
  );
};

export default Canvas;
