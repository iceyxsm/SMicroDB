import { type Component, For } from "solid-js";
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
        border: `1px solid ${props.selected ? "var(--color-primary)" : "var(--color-border)"}`,
        "border-radius": "var(--radius-md)",
        "box-shadow": props.selected ? "0 0 0 2px var(--color-primary)" : "none",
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
              <span>
                {column.primaryKey && "PK "}
                {column.name}
              </span>
              <span style={{ color: "var(--color-text-muted)", "font-family": "var(--font-mono)" }}>
                {column.type}
              </span>
            </div>
          )}
        </For>
      </div>
    </div>
  );
};

export default TableNode;
