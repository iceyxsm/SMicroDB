import type { Component } from "solid-js";
import Canvas from "@canvas/Canvas";

const AppShell: Component = () => {
  return (
    <div
      class="app-shell"
      style={{
        display: "grid",
        "grid-template-rows": "48px 1fr",
        "grid-template-columns": "260px 1fr",
        height: "100%",
        width: "100%",
      }}
    >
      <header
        style={{
          "grid-column": "1 / -1",
          display: "flex",
          "align-items": "center",
          padding: "0 16px",
          background: "var(--color-surface)",
          "border-bottom": "1px solid var(--color-border)",
        }}
      >
        <span style={{ "font-weight": "700", "font-size": "14px" }}>SMicroDB</span>
      </header>

      <aside
        style={{
          background: "var(--color-surface)",
          "border-right": "1px solid var(--color-border)",
          overflow: "auto",
          padding: "12px",
        }}
      >
        <p style={{ color: "var(--color-text-muted)", "font-size": "12px" }}>Tables panel</p>
      </aside>

      <main style={{ position: "relative", overflow: "hidden" }}>
        <Canvas />
      </main>
    </div>
  );
};

export default AppShell;
