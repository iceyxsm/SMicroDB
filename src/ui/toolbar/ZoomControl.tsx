import type { Component } from "solid-js";
import { Minus, Plus } from "lucide-solid";
import { viewportStore } from "@engine/viewport-store";

const ZOOM_STEP = 0.1;

const ZoomControl: Component = () => {
  function zoomIn() {
    viewportStore.zoomBy(1 + ZOOM_STEP);
  }

  function zoomOut() {
    viewportStore.zoomBy(1 - ZOOM_STEP);
  }

  function handleSlider(e: Event) {
    const value = parseFloat((e.target as HTMLInputElement).value);
    viewportStore.setZoom(value / 100);
  }

  return (
    <div
      style={{
        display: "flex",
        "align-items": "center",
        gap: "6px",
        padding: "0 8px",
      }}
    >
      <button
        onClick={zoomOut}
        style={{
          display: "flex",
          border: "none",
          background: "none",
          color: "var(--color-text)",
          cursor: "pointer",
          padding: "2px",
        }}
        title="Zoom out"
      >
        <Minus size={14} />
      </button>

      <input
        type="range"
        min={viewportStore.ZOOM_MIN * 100}
        max={viewportStore.ZOOM_MAX * 100}
        value={viewportStore.zoomPercent}
        onInput={handleSlider}
        style={{ width: "80px", cursor: "pointer" }}
      />

      <button
        onClick={zoomIn}
        style={{
          display: "flex",
          border: "none",
          background: "none",
          color: "var(--color-text)",
          cursor: "pointer",
          padding: "2px",
        }}
        title="Zoom in"
      >
        <Plus size={14} />
      </button>

      <span
        style={{
          "font-size": "11px",
          color: "var(--color-text-muted)",
          "min-width": "36px",
          "text-align": "center",
        }}
      >
        {viewportStore.zoomPercent}%
      </span>
    </div>
  );
};

export default ZoomControl;
