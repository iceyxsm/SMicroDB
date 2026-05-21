import { type Component, createSignal, For, Show } from "solid-js";
import { Portal } from "solid-js/web";
import { useFloating } from "solid-floating-ui";
import { offset, flip, shift } from "@floating-ui/dom";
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

interface BadgeProps {
  label: string;
  color: string;
}

const Badge: Component<BadgeProps> = (props) => (
  <span
    style={{
      padding: "2px 6px",
      "border-radius": "4px",
      "font-size": "10px",
      "font-weight": "500",
      background: props.color,
      color: "#fff",
    }}
  >
    {props.label}
  </span>
);

interface ColumnTooltipContentProps {
  column: Column;
}

const ColumnTooltipContent: Component<ColumnTooltipContentProps> = (props) => {
  const badges = () => {
    const items: { label: string; color: string }[] = [];
    if (props.column.primaryKey) items.push({ label: "Primary", color: "#6366f1" });
    if (!props.column.nullable) items.push({ label: "Not null", color: "#22c55e" });
    if (props.column.autoIncrement) items.push({ label: "Autoincrement", color: "#8b5cf6" });
    if (props.column.unique && !props.column.primaryKey) items.push({ label: "Unique", color: "#3b82f6" });
    return items;
  };

  return (
    <>
      <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", "margin-bottom": "6px" }}>
        <span style={{ "font-size": "13px", "font-weight": "600", color: "#e0e0e0" }}>{props.column.name}</span>
        <span style={{ "font-size": "11px", "font-family": "var(--font-mono)", color: "#e5a00d", "margin-left": "16px" }}>
          {shortType(props.column.type)}
        </span>
      </div>
      <div style={{ height: "1px", background: "#555", "margin-bottom": "8px" }} />
      <Show when={badges().length > 0}>
        <div style={{ display: "flex", gap: "4px", "flex-wrap": "wrap", "margin-bottom": "8px" }}>
          <For each={badges()}>{(b) => <Badge label={b.label} color={b.color} />}</For>
        </div>
      </Show>
      <div style={{ "font-size": "11px", color: "#ccc" }}>
        <span style={{ "font-weight": "600" }}>Default:</span> {props.column.defaultValue || "Not set"}
      </div>
      <div style={{ "font-size": "11px", color: "#ccc", "margin-top": "2px" }}>
        <span style={{ "font-weight": "600" }}>Comment:</span> {props.column.comment || "Not set"}
      </div>
    </>
  );
};

export interface ConnectDragInfo {
  tableId: string;
  columnId: string;
}

interface TableNodeProps {
  table: Table;
  position: Position;
  selected: boolean;
  onSelect: (tableId: string) => void;
  onConnectStart?: (info: ConnectDragInfo, e: PointerEvent) => void;
  onConnectEnd?: (info: ConnectDragInfo) => void;
}

const TOOLTIP_OFFSET = 8;

const TableNode: Component<TableNodeProps> = (props) => {
  const [hoveredCol, setHoveredCol] = createSignal<string | null>(null);
  const [referenceEl, setReferenceEl] = createSignal<HTMLElement | null>(null);
  const [floatingEl, setFloatingEl] = createSignal<HTMLElement | null>(null);

  const position = useFloating(referenceEl, floatingEl, {
    placement: "right",
    middleware: [offset(TOOLTIP_OFFSET), flip(), shift({ padding: TOOLTIP_OFFSET })],
    strategy: "fixed",
  });

  const hoveredColumn = () => props.table.columns.find((c) => c.id === hoveredCol());

  const handleDotPointerDown = (columnId: string, e: PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    props.onConnectStart?.({ tableId: props.table.id, columnId }, e);
  };

  const handleDotPointerUp = (columnId: string, e: PointerEvent) => {
    e.stopPropagation();
    props.onConnectEnd?.({ tableId: props.table.id, columnId });
  };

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
        overflow: "visible",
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

      <div style={{ padding: "0", background: "var(--color-surface)", "border-radius": "0 0 var(--radius-md) var(--radius-md)" }}>
        <For each={props.table.columns}>
          {(column: Column, index) => (
            <div
              ref={(el) => { if (hoveredCol() === column.id) setReferenceEl(el); }}
              data-column-id={column.id}
              data-table-column={`${props.table.id}:${column.id}`}
              style={{
                position: "relative",
                padding: "8px 14px",
                "font-size": "14px",
                display: "flex",
                "justify-content": "space-between",
                "align-items": "center",
                cursor: "default",
                "border-bottom": index() < props.table.columns.length - 1 ? "1px solid var(--color-border)" : "none",
              }}
              onPointerEnter={(e) => { setReferenceEl(e.currentTarget as HTMLElement); setHoveredCol(column.id); }}
              onPointerLeave={() => { setHoveredCol(null); setReferenceEl(null); }}
            >
              <span style={{ display: "flex", "align-items": "center", gap: "8px" }}>
                <span
                  data-connect-dot={`${props.table.id}:${column.id}`}
                  onPointerDown={(e) => handleDotPointerDown(column.id, e)}
                  onPointerUp={(e) => handleDotPointerUp(column.id, e)}
                  style={{
                    width: "8px",
                    height: "8px",
                    "border-radius": "50%",
                    background: "var(--color-primary)",
                    "flex-shrink": "0",
                    cursor: "crosshair",
                    transition: "transform 0.1s ease, box-shadow 0.1s ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = "scale(1.5)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "0 0 4px var(--color-primary)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = "scale(1)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "none";
                  }}
                />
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

      <Show when={hoveredColumn()}>
        {(col) => (
          <Portal>
            <div
              ref={setFloatingEl}
              style={{
                position: "fixed",
                left: `${position.x ?? 0}px`,
                top: `${position.y ?? 0}px`,
                background: "#3a3a3a",
                border: "1px solid #555",
                "border-radius": "var(--radius-md)",
                padding: "10px 14px",
                "min-width": "180px",
                "box-shadow": "0 4px 12px rgba(0, 0, 0, 0.4)",
                "z-index": "9999",
                "pointer-events": "none",
              }}
            >
              <ColumnTooltipContent column={col()} />
            </div>
          </Portal>
        )}
      </Show>
    </div>
  );
};

export default TableNode;
