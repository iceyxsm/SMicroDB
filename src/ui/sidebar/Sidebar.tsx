import { type Component, createSignal, For, Show } from "solid-js";
import { Search, Plus, ChevronDown, ChevronRight, GripVertical, AlertTriangle, Code2 } from "lucide-solid";
import { schemaStore } from "@engine/schema-store";
import { diagramStore } from "@engine/diagram-store";
import { generateId } from "@utils/id";
import { validateSchema } from "@core/validation";
import type { Table } from "@core/types";
import TabBar from "@ui/sidebar/TabBar";
import TableEditor from "@ui/sidebar/TableEditor";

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
  const [dragIndex, setDragIndex] = createSignal<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = createSignal<number | null>(null);
  const [dbmlTable, setDbmlTable] = createSignal<string | null>(null);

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

  function handleDragStart(index: number) {
    setDragIndex(index);
  }

  function handleDragOver(e: DragEvent, index: number) {
    e.preventDefault();
    setDragOverIndex(index);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
  }

  function handleDragEnd() {
    const from = dragIndex();
    const to = dragOverIndex();
    if (from !== null && to !== null && from !== to) {
      schemaStore.reorderTables(from, to);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  }

  const filteredTables = () => {
    const q = searchQuery().toLowerCase();
    if (!q) return schemaStore.state.tables;
    return schemaStore.state.tables.filter((t) => t.name.toLowerCase().includes(q));
  };

  function generateDbml(table: Table): string {
    const lines: string[] = [`Table ${table.name} {`];
    for (const col of table.columns) {
      const attrs: string[] = [];
      if (col.primaryKey) attrs.push("pk");
      if (col.unique) attrs.push("unique");
      if (col.autoIncrement) attrs.push("increment");
      if (!col.nullable) attrs.push("not null");
      if (col.defaultValue) attrs.push(`default: '${col.defaultValue}'`);
      const attrStr = attrs.length > 0 ? ` [${attrs.join(", ")}]` : "";
      lines.push(`  ${col.name} ${col.type}${attrStr}`);
    }
    lines.push("}");
    return lines.join("\n");
  }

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
          <div style={{ display: "flex", gap: "6px", "align-items": "center" }}>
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
            <button
              onClick={addTable}
              style={{
                display: "flex",
                "align-items": "center",
                gap: "4px",
                padding: "5px 10px",
                border: "none",
                background: "var(--color-primary)",
                color: "#fff",
                cursor: "pointer",
                "border-radius": "var(--radius-sm)",
                "font-size": "11px",
                "font-weight": "500",
                "white-space": "nowrap",
              }}
            >
              <Plus size={12} />
              Add table
            </button>
          </div>
        </div>

        <div style={{ flex: "1", overflow: "auto", padding: "0 8px" }}>
          <For each={filteredTables()}>
            {(table, index) => (
              <div
                style={{ "margin-bottom": "2px" }}
                draggable={!searchQuery()}
                onDragStart={() => handleDragStart(index())}
                onDragOver={(e) => handleDragOver(e, index())}
                onDrop={(e) => handleDrop(e)}
                onDragEnd={handleDragEnd}
              >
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
                    opacity: dragIndex() === index() ? "0.5" : "1",
                    "border-top": dragOverIndex() === index() && dragIndex() !== index() ? "2px solid var(--color-primary)" : "2px solid transparent",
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
                  <button
                    onClick={(e) => { e.stopPropagation(); setDbmlTable(dbmlTable() === table.id ? null : table.id); }}
                    title="DBML view"
                    style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "22px", height: "22px", border: "none", background: dbmlTable() === table.id ? "var(--color-border)" : "none", color: "var(--color-primary)", cursor: "pointer", padding: "2px", "border-radius": "var(--radius-sm)" }}
                  >
                    <Code2 size={14} />
                  </button>
                </div>

                <Show when={expandedTables().has(table.id)}>
                  <TableEditor table={table} />
                </Show>

                <Show when={dbmlTable() === table.id}>
                  <div style={{ padding: "8px", margin: "4px 0", background: "var(--color-bg)", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)" }}>
                    <pre style={{ "font-family": "var(--font-mono)", "font-size": "10px", color: "var(--color-text)", "white-space": "pre-wrap", "word-break": "break-all", margin: "0" }}>
                      {generateDbml(table)}
                    </pre>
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
