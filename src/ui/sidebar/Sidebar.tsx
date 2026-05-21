import { type Component, createSignal, For, Show } from "solid-js";
import { Search, Plus, ChevronDown, ChevronUp, GripVertical, AlertTriangle, Code2, Eye, EyeOff } from "lucide-solid";
import { schemaStore } from "@engine/schema-store";
import { diagramStore } from "@engine/diagram-store";
import { generateId } from "@utils/id";
import { validateSchema } from "@core/validation";
import { useMaxOpenTables } from "@ui/settings/max-open-tables";
import type { Table } from "@core/types";
import TabBar from "@ui/sidebar/TabBar";
import TableEditor from "@ui/sidebar/TableEditor";
import RelationshipsTab from "@ui/sidebar/RelationshipsTab";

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

function generateSchemaDbml(tables: Table[]): string {
  const blocks: string[] = [];
  for (const table of tables) {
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
    blocks.push(lines.join("\n"));
  }
  return blocks.join("\n\n");
}

interface TableRowProps {
  table: Table;
  index: number;
  expanded: boolean;
  hidden: boolean;
  selected: boolean;
  dragging: boolean;
  dragOver: boolean;
  searchActive: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  onToggleVisibility: () => void;
  onDragStart: () => void;
  onDragOver: (e: DragEvent) => void;
  onDrop: (e: DragEvent) => void;
  onDragEnd: () => void;
}

const TableRow: Component<TableRowProps> = (props) => {
  return (
    <div
      class="table-row"
      style={{
        "margin-bottom": "6px",
        "border-left": `3px solid ${props.table.color || DEFAULT_TABLE_COLOR}`,
        "border-bottom": "1px solid var(--color-border)",
      }}
      draggable={!props.searchActive}
      onDragStart={props.onDragStart}
      onDragOver={props.onDragOver}
      onDrop={props.onDrop}
      onDragEnd={props.onDragEnd}
    >
      <div
        onClick={props.onSelect}
        style={{
          display: "flex",
          "align-items": "center",
          gap: "6px",
          padding: "10px 8px",
          cursor: "pointer",
          background: props.selected ? "var(--color-border)" : "transparent",
          opacity: props.dragging ? "0.5" : "1",
          "border-top": props.dragOver ? "2px solid var(--color-primary)" : "2px solid transparent",
        }}
      >
        <GripVertical size={12} color="var(--color-text-muted)" style={{ cursor: "grab", "flex-shrink": "0" }} />
        <span style={{ flex: "1", "font-size": "12px", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
          {props.table.name}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); props.onToggleVisibility(); }}
          title={props.hidden ? "Show on canvas" : "Hide from canvas"}
          style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "22px", height: "22px", border: "none", background: "none", color: "var(--color-text-muted)", cursor: "pointer", padding: "2px", "border-radius": "var(--radius-sm)" }}
        >
          {props.hidden ? <EyeOff size={12} /> : <Eye size={12} />}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); props.onToggleExpand(); }}
          style={{ display: "flex", border: "none", background: "none", color: "var(--color-text-muted)", cursor: "pointer", padding: "2px", "border-radius": "var(--radius-sm)" }}
        >
          {props.expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>
      <Show when={props.expanded}>
        <div style={{ padding: "0 4px" }}>
          <TableEditor table={props.table} />
        </div>
      </Show>
    </div>
  );
};

interface IssuesPanelProps {
  issues: () => { type: string; message: string }[];
  issuesOpen: () => boolean;
  setIssuesOpen: (v: boolean) => void;
}

const IssuesPanel: Component<IssuesPanelProps> = (props) => {
  return (
    <div style={{ "border-top": "1px solid var(--color-border)", "flex-shrink": "0" }}>
      <button
        onClick={() => props.setIssuesOpen(!props.issuesOpen())}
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
        <AlertTriangle size={14} color={props.issues().length > 0 ? "var(--color-warning)" : "var(--color-text-muted)"} />
        <span>Issues</span>
        <Show when={props.issues().length > 0}>
          <span style={{ background: "var(--color-danger)", color: "#fff", "border-radius": "50%", width: "16px", height: "16px", display: "flex", "align-items": "center", "justify-content": "center", "font-size": "10px" }}>
            {props.issues().length}
          </span>
        </Show>
        <span style={{ "margin-left": "auto" }}>
          {props.issuesOpen() ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </span>
      </button>
      <Show when={props.issuesOpen()}>
        <div style={{ padding: "0 12px 8px", "max-height": "120px", overflow: "auto" }}>
          <For each={props.issues()}>
            {(issue) => (
              <p style={{ "font-size": "11px", color: issue.type === "error" ? "var(--color-danger)" : "var(--color-warning)", padding: "2px 0" }}>
                {issue.message}
              </p>
            )}
          </For>
          <Show when={props.issues().length === 0}>
            <p style={{ "font-size": "11px", color: "var(--color-text-muted)" }}>No issues found.</p>
          </Show>
        </div>
      </Show>
    </div>
  );
};

interface TableTabContentProps {
  searchQuery: () => string;
  setSearchQuery: (v: string) => void;
  dbmlOpen: () => boolean;
  setDbmlOpen: (v: boolean) => void;
  addTable: () => void;
  filteredTables: () => Table[];
  expandedTables: () => Set<string>;
  dragIndex: () => number | null;
  dragOverIndex: () => number | null;
  setDragIndex: (v: number | null) => void;
  setDragOverIndex: (v: number | null) => void;
  handleDragEnd: () => void;
  toggleExpand: (id: string) => void;
  toggleVisibility: (id: string) => void;
}

const TableTabContent: Component<TableTabContentProps> = (props) => {
  return (
    <>
      <div style={{ padding: "8px 2px", "flex-shrink": "0" }}>
        <div style={{ display: "flex", gap: "6px", "align-items": "stretch" }}>
          <div style={{ flex: "1", display: "flex", "align-items": "center", gap: "6px", padding: "7px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)" }}>
            <Search size={12} color="var(--color-text-muted)" />
            <input
              type="text"
              placeholder="Search..."
              value={props.searchQuery()}
              onInput={(e) => props.setSearchQuery(e.currentTarget.value)}
              style={{ border: "none", background: "none", outline: "none", color: "var(--color-text)", "font-size": "11px", width: "100%" }}
            />
          </div>
          <button
            onClick={() => props.setDbmlOpen(!props.dbmlOpen())}
            title="DBML schema view"
            style={{
              display: "flex",
              "align-items": "center",
              "justify-content": "center",
              width: "32px",
              border: "1px solid var(--color-border)",
              background: props.dbmlOpen() ? "var(--color-border)" : "rgba(255,255,255,0.08)",
              color: "var(--color-primary)",
              cursor: "pointer",
              "border-radius": "var(--radius-sm)",
            }}
          >
            <Code2 size={14} />
          </button>
          <button
            onClick={props.addTable}
            style={{
              display: "flex",
              "align-items": "center",
              gap: "4px",
              padding: "7px 12px",
              border: "none",
              background: "var(--color-primary)",
              color: "#fff",
              cursor: "pointer",
              "border-radius": "var(--radius-sm)",
              "font-size": "11px",
              "font-weight": "500",
              "white-space": "nowrap",
              "margin-left": "auto",
            }}
          >
            <Plus size={12} />
            Add table
          </button>
        </div>
      </div>
      <Show when={props.dbmlOpen()}>
        <div style={{ padding: "0 8px 8px", "flex-shrink": "0" }}>
          <div style={{ padding: "8px", background: "var(--color-bg)", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", "max-height": "200px", overflow: "auto" }}>
            <pre style={{ "font-family": "var(--font-mono)", "font-size": "10px", color: "var(--color-text)", "white-space": "pre-wrap", "word-break": "break-all", margin: "0" }}>
              {generateSchemaDbml(schemaStore.state.tables)}
            </pre>
          </div>
        </div>
      </Show>
      <div style={{ flex: "1", overflow: "auto", padding: "0 2px" }}>
        <For each={props.filteredTables()}>
          {(table, index) => (
            <TableRow
              table={table}
              index={index()}
              expanded={props.expandedTables().has(table.id)}
              hidden={diagramStore.isHidden(table.id)}
              selected={diagramStore.isSelected(table.id)}
              dragging={props.dragIndex() === index()}
              dragOver={props.dragOverIndex() === index() && props.dragIndex() !== index()}
              searchActive={!!props.searchQuery()}
              onSelect={() => {
                diagramStore.select(table.id);
                if (!props.expandedTables().has(table.id)) {
                  props.toggleExpand(table.id);
                }
              }}
              onToggleExpand={() => props.toggleExpand(table.id)}
              onToggleVisibility={() => props.toggleVisibility(table.id)}
              onDragStart={() => props.setDragIndex(index())}
              onDragOver={(e) => { e.preventDefault(); props.setDragOverIndex(index()); }}
              onDrop={(e) => e.preventDefault()}
              onDragEnd={props.handleDragEnd}
            />
          )}
        </For>
        <Show when={props.filteredTables().length === 0}>
          <p style={{ color: "var(--color-text-muted)", "font-size": "11px", "text-align": "center", padding: "24px 0" }}>
            {props.searchQuery() ? "No tables match your search." : "No tables yet. Click Add table to create one."}
          </p>
        </Show>
      </div>
    </>
  );
};

const Sidebar: Component = () => {
  const [activeTab, setActiveTab] = createSignal<SidebarTab>("tables");
  const [searchQuery, setSearchQuery] = createSignal("");
  const [expandedTables, setExpandedTables] = createSignal<Set<string>>(new Set());
  const [issuesOpen, setIssuesOpen] = createSignal(false);
  const [dragIndex, setDragIndex] = createSignal<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = createSignal<number | null>(null);
  const [dbmlOpen, setDbmlOpen] = createSignal(false);
  const { maxOpenTables } = useMaxOpenTables();

  function addTable() {
    const table = createDefaultTable();
    schemaStore.addTable(table);
    diagramStore.addNode(table.id, { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 });
    diagramStore.select(table.id);
  }

  function toggleExpand(tableId: string) {
    const next = new Set(expandedTables());
    if (next.has(tableId)) {
      next.delete(tableId);
    } else {
      next.add(tableId);
      while (next.size > maxOpenTables()) {
        const first = next.values().next().value;
        if (first && first !== tableId) {
          next.delete(first);
        } else {
          break;
        }
      }
    }
    setExpandedTables(next);
  }

  function toggleVisibility(tableId: string) {
    diagramStore.toggleHidden(tableId);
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
        <TableTabContent
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          dbmlOpen={dbmlOpen}
          setDbmlOpen={setDbmlOpen}
          addTable={addTable}
          filteredTables={filteredTables}
          expandedTables={expandedTables}
          dragIndex={dragIndex}
          dragOverIndex={dragOverIndex}
          setDragIndex={setDragIndex}
          setDragOverIndex={setDragOverIndex}
          handleDragEnd={handleDragEnd}
          toggleExpand={toggleExpand}
          toggleVisibility={toggleVisibility}
        />
      </Show>
      <Show when={activeTab() === "relationships"}>
        <RelationshipsTab />
      </Show>
      <Show when={activeTab() !== "tables" && activeTab() !== "relationships"}>
        <div style={{ flex: "1", display: "flex", "align-items": "center", "justify-content": "center" }}>
          <p style={{ color: "var(--color-text-muted)", "font-size": "11px" }}>Coming soon</p>
        </div>
      </Show>
      <IssuesPanel issues={issues} issuesOpen={issuesOpen} setIssuesOpen={setIssuesOpen} />
    </div>
  );
};

export default Sidebar;
