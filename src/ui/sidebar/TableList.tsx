import { type Component, For } from "solid-js";
import { Plus } from "lucide-solid";
import { schemaStore } from "@engine/schema-store";
import { diagramStore } from "@engine/diagram-store";
import { generateId } from "@utils/id";
import type { Table } from "@core/types";

const DEFAULT_TABLE_COLOR = "#6366f1";

function createDefaultTable(): Table {
  const id = generateId();
  return {
    id,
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

const TableList: Component = () => {
  function addTable() {
    const table = createDefaultTable();
    schemaStore.addTable(table);
    diagramStore.addNode(table.id, { x: 100 + Math.random() * 200, y: 100 + Math.random() * 200 });
    diagramStore.select(table.id);
  }

  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "8px" }}>
      <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center" }}>
        <span style={{ "font-size": "12px", "font-weight": "600", color: "var(--color-text)" }}>
          Tables
        </span>
        <button
          onClick={addTable}
          title="Add Table"
          style={{
            display: "flex",
            "align-items": "center",
            gap: "4px",
            padding: "4px 8px",
            border: "1px solid var(--color-border)",
            background: "none",
            color: "var(--color-text)",
            cursor: "pointer",
            "border-radius": "var(--radius-sm)",
            "font-size": "11px",
          }}
        >
          <Plus size={12} />
          Add
        </button>
      </div>

      <For each={schemaStore.state.tables}>
        {(table) => (
          <button
            onClick={() => diagramStore.select(table.id)}
            style={{
              display: "flex",
              "align-items": "center",
              gap: "8px",
              padding: "6px 8px",
              border: "none",
              background: diagramStore.isSelected(table.id) ? "var(--color-border)" : "none",
              color: "var(--color-text)",
              cursor: "pointer",
              "border-radius": "var(--radius-sm)",
              "font-size": "12px",
              "text-align": "left",
              width: "100%",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                "border-radius": "2px",
                background: table.color || DEFAULT_TABLE_COLOR,
                "flex-shrink": "0",
              }}
            />
            <span>{table.name}</span>
            <span style={{ color: "var(--color-text-muted)", "margin-left": "auto", "font-size": "10px" }}>
              {table.columns.length} col
            </span>
          </button>
        )}
      </For>

      {schemaStore.state.tables.length === 0 && (
        <p style={{ color: "var(--color-text-muted)", "font-size": "11px", "text-align": "center", padding: "16px 0" }}>
          No tables yet. Click Add to create one.
        </p>
      )}
    </div>
  );
};

export default TableList;
