import { type Component, createSignal, For, Show } from "solid-js";
import { Search, Plus, ChevronDown, ChevronRight, GripVertical, AlertTriangle } from "lucide-solid";
import { schemaStore } from "@engine/schema-store";
import { diagramStore } from "@engine/diagram-store";
import { generateId } from "@utils/id";
import { validateSchema } from "@core/validation";
import type { Table } from "@core/types";
import TabBar from "@ui/sidebar/TabBar";

type SidebarTab = "tables" | "relationships" | "areas" | "notes" | "types";

const DEFAULT_TABLE_COLOR = "#6366f1";

function createDefaultTable(): Table {
  return {
    id: generateId(),
    name: `table_${schemaStore.state.tables.length + 1}`,
    schema: "public",
    columns: [
      {
        id: generateId(),
        name: "id",
        type: "integer",
        nullable: false,
        primaryKey: true,
        unique: true,
        autoIncrement: true,
        defaultValue: null,
        comment: "",
        check: "",
      },
    ],
    indexes: [],
    comment: "",
    color: DEFAULT_TABLE_COLOR,
  };
}

const Sidebar: Component = () => {
  const [activeTab, setActiveTab] = createSignal<SidebarTab>("tables");
  const [searchQuery, setSearchQuery] = createSignal("");
  const [expandedTables, setExpandedTables] = createSignal<Set<string>>(new Set());
  const [issuesOpen, setIssuesOpen] = createSignal(false);

  function addTable() {
    const table = createDefaultTable();
    schemaStore.addTable(table);
    diagramStore.addNode(table.id, { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 });
    diagramStore.select(table.id);
  }

  function toggleExpand(tableId: string) {
    const next = new Set(expandedTables());
    if (next.has(tableId)) next.delete(tableId);
    else next.add(tableId);
    setExpandedTables(next);
  }

  const filteredTables = () => {
    const q = searchQuery().toLowerCase();
    if (!q) return schemaStore.state.tables;
    return schemaStore.state.tables.filter((t) => t.name.toLowerCase().includes(q));
  };

  const issues = () => validateSchema(schemaStore.state);

  const tabs: { id: SidebarTab; label: string; count: () => number }[] = [
    { id: "tables", label: "Tables", count: () => schemaStore.state.tables.length },
    { id: "relationships", label: "Relationships", count: () => schemaStore.state.relationships.length },
    { id: "areas", label: "Areas", count: () => 0 },
    { id: "notes", label: "Notes", count: () => 0 },
    { id: "types", label: "Types", count: () => schemaStore.state.customTypes.length + schemaStore.state.enums.length },
  ];

  return (
    <div style={{ display: "flex", "flex-direction": "column", height: "100%" }}>
      <TabBar activeTab={activeTab()} onTabChange={setActiveTab} tabs={tabs} />

      <Show when={activeTab() === "tables"}>
        <div style={{ padding: "8px", "flex-shrink": "0" }}>
          <div style={{ display: "flex", gap: "6px", "align-items": "center", "margin-bottom": "8px" }}>
            <div style={{ flex: "1", display: "flex", "align-items": "center", gap: "6px", padding: "5px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)" }}>
              <Search size={12} color="var(--color-text-muted)" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery()}
                onInput={(e) => setSearchQuery(e.currentTarget.value)}
                style={{ border: "none", background: "none", outline: "none", color: "var(--color-text)", "font-size": "11px", width: "100%" }}
              />
            </div>
          </div>
          <button
            onClick={addTable}
            style={{
              display: "flex",
              "align-items": "center",
              "justify-content": "center",
              gap: "4px",
              width: "100%",
              padding: "6px",
              border: "none",
              background: "var(--color-primary)",
              color: "#fff",
              cursor: "pointer",
              "border-radius": "var(--radius-sm)",
              "font-size": "11px",
              "font-weight": "500",
            }}
          >
            <Plus size={12} />
            Add table
          </button>
        </div>

        <div style={{ flex: "1", overflow: "auto", padding: "0 8px" }}>
          <For each={filteredTables()}>
            {(table) => (
              <div style={{ "margin-bottom": "2px" }}>
                <div
                  onClick={() => diagramStore.select(table.id)}
                  style={{
                    display: "flex",
                    "align-items": "center",
                    gap: "6px",
                    padding: "6px 4px",
                    cursor: "pointer",
                    "border-radius": "var(--radius-sm)",
                    background: diagramStore.isSelected(table.id) ? "var(--color-border)" : "transparent",
                    "border-left": `3px solid ${table.color || DEFAULT_TABLE_COLOR}`,
                  }}
                >
                  <GripVertical size={12} color="var(--color-text-muted)" style={{ cursor: "grab", "flex-shrink": "0" }} />
                  <span style={{ flex: "1", "font-size": "12px", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
                    {table.name}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleExpand(table.id); }}
                    style={{ display: "flex", border: "none", background: "none", color: "var(--color-text-muted)", cursor: "pointer", padding: "2px" }}
                  >
                    {expandedTables().has(table.id) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>
                </div>

                <Show when={expandedTables().has(table.id)}>
                  <div style={{ "padding-left": "24px", "margin-bottom": "4px" }}>
                    <For each={table.columns}>
                      {(col) => (
                        <div style={{ display: "flex", "justify-content": "space-between", padding: "2px 4px", "font-size": "11px", color: "var(--color-text-muted)" }}>
                          <span>{col.primaryKey ? "PK " : ""}{col.name}</span>
                          <span style={{ "font-family": "var(--font-mono)", "font-size": "10px" }}>{col.type}</span>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </div>
            )}
          </For>

          <Show when={filteredTables().length === 0}>
            <p style={{ color: "var(--color-text-muted)", "font-size": "11px", "text-align": "center", padding: "24px 0" }}>
              {searchQuery() ? "No tables match your search." : "No tables yet. Click Add table to create one."}
            </p>
          </Show>
        </div>
      </Show>

      <Show when={activeTab() !== "tables"}>
        <div style={{ flex: "1", display: "flex", "align-items": "center", "justify-content": "center" }}>
          <p style={{ color: "var(--color-text-muted)", "font-size": "11px" }}>Coming soon</p>
        </div>
      </Show>

      <div style={{ "border-top": "1px solid var(--color-border)", "flex-shrink": "0" }}>
        <button
          onClick={() => setIssuesOpen(!issuesOpen())}
          style={{
            display: "flex",
            "align-items": "center",
            gap: "6px",
            width: "100%",
            padding: "8px 12px",
            border: "none",
            background: "none",
            color: "var(--color-text)",
            cursor: "pointer",
            "font-size": "12px",
          }}
        >
          <AlertTriangle size={14} color={issues().length > 0 ? "var(--color-warning)" : "var(--color-text-muted)"} />
          <span>Issues</span>
          <Show when={issues().length > 0}>
            <span style={{ background: "var(--color-danger)", color: "#fff", "border-radius": "50%", width: "16px", height: "16px", display: "flex", "align-items": "center", "justify-content": "center", "font-size": "10px" }}>
              {issues().length}
            </span>
          </Show>
          <span style={{ "margin-left": "auto" }}>
            {issuesOpen() ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        </button>

        <Show when={issuesOpen()}>
          <div style={{ padding: "0 12px 8px", "max-height": "120px", overflow: "auto" }}>
            <For each={issues()}>
              {(issue) => (
                <p style={{ "font-size": "11px", color: issue.type === "error" ? "var(--color-danger)" : "var(--color-warning)", padding: "2px 0" }}>
                  {issue.message}
                </p>
              )}
            </For>
            <Show when={issues().length === 0}>
              <p style={{ "font-size": "11px", color: "var(--color-text-muted)" }}>No issues found.</p>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  );
};

export default Sidebar;
