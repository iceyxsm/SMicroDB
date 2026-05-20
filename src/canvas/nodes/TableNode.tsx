import { type Component, For } from "solid-js";
import { Key } from "lucide-solid";
import type { Column, Table } from "@core/types";
import type { Position } from "@core/types";

const TYPE_SHORT: Record<string, string> = {
  integer: "INT",
  bigint: "BIGINT",
  smallint: "SINT",
  serial: "SER",
  varchar: "VCHAR",
  text: "TXT",
  boolean: "BOOL",
  date: "DATE",
  timestamp: "TS",
  uuid: "UUID",
  json: "JSON",
  jsonb: "JSONB",
  numeric: "NUM",
  real: "REAL",
  bytea: "BIN",
};

const MAX_TYPE_ABBREV_LENGTH = 5;

function shortType(type: string): string {
  return TYPE_SHORT[type.toLowerCase()] || type.toUpperCase().slice(0, MAX_TYPE_ABBREV_LENGTH);
}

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
        border: props.selected ? "1.5px solid rgba(99, 102, 241, 0.7)" : "1.5px solid rgba(255, 255, 255, 0.12)",
        "border-radius": "var(--radius-md)",
        "box-shadow": props.selected ? "0 0 8px rgba(99, 102, 241, 0.2)" : "0 2px 8px rgba(0, 0, 0, 0.2)",
        "user-select": "none",
        overflow: "hidden",
      }}
      onClick={() => props.onSelect(props.table.id)}
    >
      <div
        style={{
          height: "8px",
          background: props.table.color || "var(--color-primary)",
          "border-radius": "var(--radius-md) var(--radius-md) 0 0",
        }}
      />
      <div
        style={{
          padding: "8px 12px",
          "font-weight": "600",
          "font-size": "13px",
          "border-bottom": "1px solid var(--color-border)",
          background: "var(--color-bg)",
          color: "var(--color-text)",
        }}
      >
        {props.table.name}
      </div>

      <div style={{ padding: "6px 0", background: "var(--color-surface)" }}>
        <For each={props.table.columns}>
          {(column: Column) => (
            <div
              style={{
                padding: "6px 14px",
                "font-size": "14px",
                display: "flex",
                "justify-content": "space-between",
                "align-items": "center",
              }}
            >
              <span style={{ display: "flex", "align-items": "center", gap: "8px" }}>
                <span style={{ width: "8px", height: "8px", "border-radius": "50%", background: "var(--color-primary)", "flex-shrink": "0" }} />
                {column.name}
              </span>
              <span style={{ display: "flex", "align-items": "center", gap: "6px" }}>
                {column.primaryKey && <Key size={14} color="var(--color-text-muted)" />}
                {column.nullable && <span style={{ color: "var(--color-warning)", "font-weight": "700", "font-size": "13px" }}>?</span>}
                <span style={{ color: "#e5a00d", "font-family": "var(--font-mono)", "font-size": "12px" }}>
                  {shortType(column.type)}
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
