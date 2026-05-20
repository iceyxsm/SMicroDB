import { type Component, For } from "solid-js";
import { Key } from "lucide-solid";
import type { Column, Table } from "@core/types";
import type { Position } from "@core/types";

interface TableNodeProps {
  table: Table;
  position: Position;
  selected: boolean;
  onSelect: (tableId: string) => void;
}

const TableNode: Component<TableNodeProps> = (props) => {
  return (
    <div
      class="table-node"
      classList={{ selected: props.selected }}
      style={{
        position: "absolute",
        left: `${props.position.x}px`,
        top: `${props.position.y}px`,
        "min-width": "200px",
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        "border-radius": "var(--radius-md)",
        "box-shadow": "none",
        "user-select": "none",
      }}
      onClick={() => props.onSelect(props.table.id)}
    >
      <div
        style={{
          padding: "8px 12px",
          "font-weight": "600",
          "font-size": "13px",
          "border-bottom": "1px solid var(--color-border)",
          background: props.table.color || "var(--color-primary)",
          color: "#fff",
          "border-radius": "var(--radius-md) var(--radius-md) 0 0",
        }}
      >
        {props.table.name}
      </div>

      <div style={{ padding: "4px 0" }}>
        <For each={props.table.columns}>
          {(column: Column) => (
            <div
              style={{
                padding: "4px 12px",
                "font-size": "12px",
                display: "flex",
                "justify-content": "space-between",
                "align-items": "center",
              }}
            >
              <span style={{ display: "flex", "align-items": "center", gap: "4px" }}>
                <span style={{ width: "6px", height: "6px", "border-radius": "50%", background: "var(--color-primary)", "flex-shrink": "0" }} />
                {column.name}
              </span>
              <span style={{ display: "flex", "align-items": "center", gap: "4px" }}>
                {column.primaryKey && <Key size={12} color="var(--color-text-muted)" />}
                {column.nullable && <span style={{ color: "var(--color-warning)", "font-weight": "700", "font-size": "12px" }}>?</span>}
                <span style={{ color: "#e5a00d", "font-family": "var(--font-mono)" }}>
                  {column.type.toUpperCase()}
                </span>
              </span>
            </div>
          )}
        </For>
      </div>
    </div>
  );
};

export default TableNode;
