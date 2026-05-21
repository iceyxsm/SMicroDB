import { type Component, For, Show } from "solid-js";
import { Trash2, ArrowRight } from "lucide-solid";
import { schemaStore } from "@engine/schema-store";
import type { Relationship } from "@core/types";

const CARDINALITY_LABELS: Record<string, string> = {
  "one-to-one": "1:1",
  "one-to-many": "1:N",
  "many-to-many": "N:M",
};

function getTableName(tableId: string): string {
  return schemaStore.state.tables.find((t) => t.id === tableId)?.name ?? "Unknown";
}

function getColumnName(tableId: string, columnId: string): string {
  const table = schemaStore.state.tables.find((t) => t.id === tableId);
  return table?.columns.find((c) => c.id === columnId)?.name ?? "Unknown";
}

interface RelationshipRowProps {
  relationship: Relationship;
  onDelete: () => void;
}

const RelationshipRow: Component<RelationshipRowProps> = (props) => {
  const srcTable = () => getTableName(props.relationship.sourceTableId);
  const srcCol = () => getColumnName(props.relationship.sourceTableId, props.relationship.sourceColumnId);
  const tgtTable = () => getTableName(props.relationship.targetTableId);
  const tgtCol = () => getColumnName(props.relationship.targetTableId, props.relationship.targetColumnId);
  const cardinality = () => CARDINALITY_LABELS[props.relationship.cardinality] ?? "1:N";

  return (
    <div
      style={{
        padding: "8px",
        "border-bottom": "1px solid var(--color-border)",
        "font-size": "11px",
      }}
    >
      <div style={{ display: "flex", "align-items": "center", "justify-content": "space-between", "margin-bottom": "4px" }}>
        <span
          style={{
            background: "var(--color-primary)",
            color: "#fff",
            padding: "1px 5px",
            "border-radius": "3px",
            "font-size": "10px",
            "font-weight": "600",
          }}
        >
          {cardinality()}
        </span>
        <button
          onClick={props.onDelete}
          style={{
            display: "flex",
            border: "none",
            background: "none",
            color: "var(--color-danger)",
            cursor: "pointer",
            padding: "2px",
          }}
        >
          <Trash2 size={12} />
        </button>
      </div>
      <div style={{ display: "flex", "align-items": "center", gap: "4px", color: "var(--color-text)" }}>
        <span style={{ "font-weight": "500" }}>{srcTable()}</span>
        <span style={{ color: "var(--color-text-muted)" }}>.</span>
        <span style={{ color: "var(--color-text-muted)" }}>{srcCol()}</span>
        <ArrowRight size={10} color="var(--color-text-muted)" />
        <span style={{ "font-weight": "500" }}>{tgtTable()}</span>
        <span style={{ color: "var(--color-text-muted)" }}>.</span>
        <span style={{ color: "var(--color-text-muted)" }}>{tgtCol()}</span>
      </div>
      <div style={{ "margin-top": "2px", color: "var(--color-text-muted)", "font-size": "10px" }}>
        ON DELETE {props.relationship.onDelete} · ON UPDATE {props.relationship.onUpdate}
      </div>
    </div>
  );
};

const RelationshipsTab: Component = () => {
  function deleteRelationship(id: string) {
    schemaStore.removeRelationship(id);
  }

  return (
    <div style={{ flex: "1", overflow: "auto", padding: "0 2px" }}>
      <Show
        when={schemaStore.state.relationships.length > 0}
        fallback={
          <p style={{ color: "var(--color-text-muted)", "font-size": "11px", "text-align": "center", padding: "24px 0" }}>
            No relationships yet. Drag from a column dot to another to create one.
          </p>
        }
      >
        <For each={schemaStore.state.relationships}>
          {(rel) => (
            <RelationshipRow
              relationship={rel}
              onDelete={() => deleteRelationship(rel.id)}
            />
          )}
        </For>
      </Show>
    </div>
  );
};

export default RelationshipsTab;
