import { type Component, Show, createSignal, onCleanup } from "solid-js";
import { Sun, Moon } from "lucide-solid";
import Canvas from "@canvas/Canvas";
import { useTheme } from "@ui/theme";
import Toolbar from "@ui/toolbar/Toolbar";
import { schemaStore } from "@engine/schema-store";
import { diagramStore } from "@engine/diagram-store";
import { historyStore } from "@engine/history-store";
import { dialectRegistry } from "@dialects/index";

import ZoomControl from "@ui/toolbar/ZoomControl";
import SettingsPanel from "@ui/settings/SettingsPanel";
import Sidebar from "@ui/sidebar/Sidebar";
import RadialMenu, { getCanvasMenuItems } from "@ui/context-menu/RadialMenu";
import SaveStatus from "@ui/shell/SaveStatus";

const AppShell: Component = () => {
  const { theme, toggle } = useTheme();
  const [showGrid, setShowGrid] = createSignal(true);
  const [settingsOpen, setSettingsOpen] = createSignal(false);
  const [radialMenu, setRadialMenu] = createSignal<{ x: number; y: number } | null>(null);

  function handleKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey && e.key === "z" && !e.shiftKey) {
      e.preventDefault();
      historyStore.undo();
    } else if (e.ctrlKey && (e.key === "y" || (e.key === "Z" && e.shiftKey))) {
      e.preventDefault();
      historyStore.redo();
    }
  }

  document.addEventListener("keydown", handleKeyDown);
  onCleanup(() => document.removeEventListener("keydown", handleKeyDown));

  function handleNew() {
    schemaStore.reset();
  }

  function handleOpen() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const text = await file.text();
      const schema = JSON.parse(text);
      schemaStore.load(schema);
    };
    input.click();
  }

  function handleSave() {
    handleExportJSON();
  }

  function handleImportSQL() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".sql";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      await file.text();
    };
    input.click();
  }

  function handleExportSQL() {
    const schema = schemaStore.state;
    const dialect = dialectRegistry.get(schema.dialect) ?? dialectRegistry.get("postgres");
    const sql = dialect ? dialect.generateSQL(schema) : "";
    const blob = new Blob([sql], { type: "text/sql" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${schema.name}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportJSON() {
    const schema = schemaStore.state;
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${schema.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function noop() {}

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
          "justify-content": "space-between",
          padding: "0 16px",
          background: "var(--color-surface)",
          "border-bottom": "1px solid var(--color-border)",
        }}
      >
        <div style={{ display: "flex", "align-items": "center", gap: "12px", position: "relative" }}>
          <img src="/logo.png" alt="SMicroDB" style={{ width: "24px", height: "24px" }} />
          <span style={{ "font-weight": "700", "font-size": "14px" }}>SMicroDB</span>
          <Toolbar
            onNew={handleNew}
            onOpen={handleOpen}
            onSave={handleSave}
            onImportSQL={handleImportSQL}
            onExportSQL={handleExportSQL}
            onExportJSON={handleExportJSON}
            onUndo={() => historyStore.undo()}
            onRedo={() => historyStore.redo()}
            onCut={noop}
            onCopy={noop}
            onPaste={noop}
            onDelete={noop}
            onSelectAll={noop}
            onZoomIn={noop}
            onZoomOut={noop}
            onZoomReset={noop}
            onToggleGrid={() => setShowGrid(!showGrid())}
            onSettings={() => setSettingsOpen(!settingsOpen())}
            onMCPStart={noop}
            onMCPStatus={noop}
            canUndo={historyStore.canUndo()}
            canRedo={historyStore.canRedo()}
          />
          <SettingsPanel open={settingsOpen()} onClose={() => setSettingsOpen(false)} />
        </div>
        <div style={{ display: "flex", "align-items": "center", gap: "8px" }}>
          <SaveStatus />
          <button
            onClick={toggle}
            style={{
              background: "none",
              border: "1px solid var(--color-border)",
              "border-radius": "var(--radius-sm)",
              padding: "6px",
              cursor: "pointer",
              display: "flex",
              "align-items": "center",
              color: "var(--color-text)",
            }}
            title={`Switch to ${theme() === "light" ? "dark" : "light"} mode`}
          >
            <Show when={theme() === "light"} fallback={<Sun size={16} />}>
              <Moon size={16} />
            </Show>
          </button>
        </div>
      </header>

      <aside
        style={{
          background: "var(--color-surface)",
          "border-right": "1px solid var(--color-border)",
          overflow: "auto",
          padding: "12px",
        }}
      >
        <Sidebar />
      </aside>

      <main style={{ position: "relative", overflow: "hidden" }}>
        <Canvas showGrid={showGrid()} onContextMenu={(x, y) => setRadialMenu({ x, y })} />
        <div
          style={{
            position: "absolute",
            bottom: "12px",
            right: "12px",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            "border-radius": "var(--radius-md)",
            padding: "4px",
          }}
        >
          <ZoomControl />
        </div>
      </main>
      <Show when={radialMenu()}>
        <RadialMenu
          x={radialMenu()!.x}
          y={radialMenu()!.y}
          items={getCanvasMenuItems({
            onDelete: () => { const ids = [...diagramStore.state.selectedIds]; ids.forEach((id) => { schemaStore.removeTable(id); diagramStore.removeNode(id); }); diagramStore.select(null); },
            onDuplicate: noop,
            onArrange: noop,
            onAddTable: handleNew,
            onColor: noop,
            onBringFront: noop,
          })}
          onClose={() => setRadialMenu(null)}
        />
      </Show>
    </div>
  );
};

export default AppShell;
