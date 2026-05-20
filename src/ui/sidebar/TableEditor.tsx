import { type Component, createSignal, For, Show } from "solid-js";
import { GripVertical, Key, MoreHorizontal, Plus, Trash2, ChevronDown, ChevronRight } from "lucide-solid";
import { schemaStore } from "@engine/schema-store";
import { generateId } from "@utils/id";
import type { Column, Index, Table } from "@core/types";

const TYPES = ["integer", "bigint", "smallint", "serial", "varchar", "text", "boolean", "date", "timestamp", "uuid", "json", "jsonb", "numeric", "real", "bytea"];

interface TableEditorProps {
  table: Table;
}

const TableEditor: Component<TableEditorProps> = (props) => {
  const [columnOptions, setColumnOptions] = createSignal<string | null>(null);
  const [commentOpen, setCommentOpen] = createSignal(false);
  const [colDragIndex, setColDragIndex] = createSignal<number | null>(null);
  const [colDragOverIndex, setColDragOverIndex] = createSignal<number | null>(null);

  function updateName(name: string) {
    schemaStore.updateTable(props.table.id, { name });
  }

  function updateComment(comment: string) {
    schemaStore.updateTable(props.table.id, { comment });
  }

  function updateColor(color: string) {
    schemaStore.updateTable(props.table.id, { color });
  }

  function addColumn() {
    const col: Column = {
      id: generateId(),
      name: "",
      type: "integer",
      nullable: true,
      primaryKey: false,
      unique: false,
      autoIncrement: false,
      defaultValue: null,
      comment: "",
      check: "",
    };
    const updated = [...props.table.columns, col];
    schemaStore.updateTable(props.table.id, { columns: updated });
  }

  function addIndex() {
    const idx: Index = {
      id: generateId(),
      name: `idx_${props.table.name}_${props.table.indexes.length + 1}`,
      columns: [],
      unique: false,
      type: "btree",
    };
    const updated = [...props.table.indexes, idx];
    schemaStore.updateTable(props.table.id, { indexes: updated });
  }

  function updateColumn(colId: string, updates: Partial<Column>) {
    const updated = props.table.columns.map((c) => c.id === colId ? { ...c, ...updates } : c);
    schemaStore.updateTable(props.table.id, { columns: updated });
  }

  function removeColumn(colId: string) {
    const updated = props.table.columns.filter((c) => c.id !== colId);
    schemaStore.updateTable(props.table.id, { columns: updated });
  }

  function reorderColumns(fromIndex: number, toIndex: number) {
    const updated = [...props.table.columns];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    schemaStore.updateTable(props.table.id, { columns: updated });
  }

  function deleteTable() {
    schemaStore.removeTable(props.table.id);
  }

  return (
    <div style={{ padding: "8px 0" }}>
      <div style={{ "margin-bottom": "8px" }}>
        <label style={{ "font-size": "10px", color: "var(--color-text-muted)", display: "block", "margin-bottom": "2px" }}>Name:</label>
        <input
          type="text"
          value={props.table.name}
          onInput={(e) => updateName(e.currentTarget.value)}
          style={{ width: "100%", padding: "4px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "12px", outline: "none" }}
        />
      </div>

      <For each={props.table.columns}>
        {(col, index) => (
          <div
            draggable={true}
            onDragStart={() => setColDragIndex(index())}
            onDragOver={(e) => { e.preventDefault(); setColDragOverIndex(index()); }}
            onDrop={(e) => e.preventDefault()}
            onDragEnd={() => { const from = colDragIndex(); const to = colDragOverIndex(); if (from !== null && to !== null && from !== to) reorderColumns(from, to); setColDragIndex(null); setColDragOverIndex(null); }}
            style={{ display: "flex", "align-items": "center", gap: "4px", "margin-bottom": "4px", position: "relative", opacity: colDragIndex() === index() ? "0.5" : "1", "border-top": colDragOverIndex() === index() && colDragIndex() !== index() ? "2px solid var(--color-primary)" : "2px solid transparent" }}
          >            <GripVertical size={10} color="var(--color-text-muted)" style={{ cursor: "grab", "flex-shrink": "0" }} />
            <input
              type="text"
              value={col.name}
              placeholder="Name"
              onInput={(e) => updateColumn(col.id, { name: e.currentTarget.value })}
              style={{ flex: "1", padding: "3px 6px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "11px", "min-width": "0", outline: "none" }}
            />
            <TypeSelect
              value={col.type}
              types={TYPES}
              onChange={(type) => updateColumn(col.id, { type })}
            />
            <button
              onClick={() => updateColumn(col.id, { nullable: !col.nullable })}
              title="Nullable"
              style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "20px", height: "20px", padding: "0", border: "none", background: col.nullable ? "var(--color-warning)" : "var(--color-border)", color: "#fff", "border-radius": "var(--radius-sm)", cursor: "pointer", "font-size": "11px", "font-weight": "700" }}
            >
              ?
            </button>
            <button
              onClick={() => updateColumn(col.id, { primaryKey: !col.primaryKey })}
              title="Primary Key"
              style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "20px", height: "20px", padding: "0", border: "none", background: col.primaryKey ? "var(--color-primary)" : "var(--color-border)", color: "#fff", "border-radius": "var(--radius-sm)", cursor: "pointer" }}
            >
              <Key size={11} />
            </button>
            <button
              onClick={() => setColumnOptions(columnOptions() === col.id ? null : col.id)}
              title="More options"
              style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "20px", height: "20px", padding: "0", border: "1px solid var(--color-border)", background: "none", color: "var(--color-text-muted)", cursor: "pointer", "border-radius": "var(--radius-sm)" }}
            >
              <MoreHorizontal size={11} />
            </button>

            <Show when={columnOptions() === col.id}>
              <ColumnOptionsPopup
                column={col}
                onUpdate={(updates) => updateColumn(col.id, updates)}
                onDelete={() => { removeColumn(col.id); setColumnOptions(null); }}
                onClose={() => setColumnOptions(null)}
              />
            </Show>
          </div>
        )}
      </For>

      <div style={{ "margin-top": "8px", "margin-bottom": "8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)" }}>
        <button
          onClick={() => setCommentOpen(!commentOpen())}
          style={{ display: "flex", "align-items": "center", "justify-content": "space-between", width: "100%", padding: "6px 8px", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer", "font-size": "12px" }}
        >
          <span>Comment</span>
          {commentOpen() ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </button>
        <Show when={commentOpen()}>
          <div style={{ padding: "0 8px 8px" }}>
            <textarea
              value={props.table.comment}
              placeholder="Table comment..."
              onInput={(e) => updateComment(e.currentTarget.value)}
              style={{ width: "100%", padding: "6px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "11px", outline: "none", resize: "vertical", "min-height": "48px", "font-family": "inherit" }}
            />
          </div>
        </Show>
      </div>

      <div style={{ display: "flex", "align-items": "center", gap: "8px", "margin-top": "8px" }}>
        <input
          type="color"
          value={props.table.color || "#6366f1"}
          onInput={(e) => updateColor(e.currentTarget.value)}
          title="Table color"
          style={{ width: "28px", height: "28px", border: "none", "border-radius": "var(--radius-sm)", cursor: "pointer", padding: "0", background: "none" }}
        />
        <button
          onClick={addIndex}
          style={{ padding: "6px 12px", border: "1px solid var(--color-border)", background: "none", color: "var(--color-text)", cursor: "pointer", "border-radius": "var(--radius-sm)", "font-size": "11px", "white-space": "nowrap" }}
        >
          Add index
        </button>
        <button
          onClick={addColumn}
          style={{ padding: "6px 12px", border: "1px solid var(--color-border)", background: "none", color: "var(--color-text)", cursor: "pointer", "border-radius": "var(--radius-sm)", "font-size": "11px", "white-space": "nowrap" }}
        >
          Add field
        </button>
        <button
          onClick={deleteTable}
          title="Delete table"
          style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "28px", height: "28px", padding: "0", border: "none", background: "rgba(239,68,68,0.12)", color: "var(--color-danger)", cursor: "pointer", "border-radius": "var(--radius-sm)", "margin-left": "auto" }}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

interface ColumnOptionsPopupProps {
  column: Column;
  onUpdate: (updates: Partial<Column>) => void;
  onDelete: () => void;
  onClose: () => void;
}

const ColumnOptionsPopup: Component<ColumnOptionsPopupProps> = (props) => {
  return (
    <div
      style={{
        position: "fixed",
        left: "270px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "var(--color-bg)",
        border: "1px solid rgba(99, 102, 241, 0.25)",
        "border-radius": "var(--radius-md)",
        "box-shadow": "0 8px 24px rgba(0,0,0,0.4), 0 0 0 1px rgba(99, 102, 241, 0.1)",
        padding: "12px",
        "z-index": "100",
        width: "220px",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Field label="Default">
        <input
          type="text"
          value={props.column.defaultValue ?? ""}
          placeholder="Default"
          onInput={(e) => props.onUpdate({ defaultValue: e.currentTarget.value || null })}
          style={{ width: "100%", padding: "6px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-surface)", color: "var(--color-text)", "font-size": "11px", outline: "none" }}
        />
      </Field>
      <Field label="Check expression">
        <input
          type="text"
          value={props.column.check}
          placeholder="Check expression"
          onInput={(e) => props.onUpdate({ check: e.currentTarget.value })}
          style={{ width: "100%", padding: "6px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-surface)", color: "var(--color-text)", "font-size": "11px", outline: "none" }}
        />
      </Field>
      <Checkbox label="Unique" checked={props.column.unique} onChange={(v) => props.onUpdate({ unique: v })} />
      <Checkbox label="Autoincrement" checked={props.column.autoIncrement} onChange={(v) => props.onUpdate({ autoIncrement: v })} />
      <Field label="Comment">
        <input
          type="text"
          value={props.column.comment}
          placeholder="Comment"
          onInput={(e) => props.onUpdate({ comment: e.currentTarget.value })}
          style={{ width: "100%", padding: "6px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-surface)", color: "var(--color-text)", "font-size": "11px", outline: "none" }}
        />
      </Field>
      <button
        onClick={props.onDelete}
        style={{ display: "flex", "align-items": "center", gap: "6px", width: "100%", padding: "8px", "margin-top": "10px", border: "none", background: "rgba(239,68,68,0.12)", color: "var(--color-danger)", cursor: "pointer", "border-radius": "var(--radius-sm)", "font-size": "11px", "justify-content": "center", "font-weight": "500" }}
      >
        <Trash2 size={12} />
        Delete
      </button>
    </div>
  );
};

const Field: Component<{ label: string; children: any }> = (props) => (
  <div style={{ "margin-bottom": "10px" }}>
    <label style={{ "font-size": "11px", color: "var(--color-text-muted)", display: "block", "margin-bottom": "4px" }}>{props.label}</label>
    {props.children}
  </div>
);

const Checkbox: Component<{ label: string; checked: boolean; onChange: (v: boolean) => void }> = (props) => (
  <label style={{ display: "flex", "align-items": "center", gap: "8px", "margin-bottom": "8px", "font-size": "11px", cursor: "pointer", color: "var(--color-text)" }}>
    <input
      type="checkbox"
      checked={props.checked}
      onChange={(e) => props.onChange(e.currentTarget.checked)}
      style={{ width: "16px", height: "16px", "accent-color": "var(--color-primary)", cursor: "pointer", "border-radius": "3px" }}
    />
    <span style={{ "font-weight": props.checked ? "500" : "400" }}>{props.label}</span>
  </label>
);

const VISIBLE_ITEMS = 4;

const TypeSelect: Component<{ value: string; types: string[]; onChange: (v: string) => void }> = (props) => {
  const [open, setOpen] = createSignal(false);
  const [search, setSearch] = createSignal("");

  const filtered = () => {
    const q = search().toLowerCase();
    return q ? props.types.filter((t) => t.includes(q)) : props.types;
  };

  return (
    <div style={{ position: "relative", width: "70px" }}>
      <button
        onClick={() => setOpen(!open())}
        style={{ width: "100%", padding: "3px 4px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "10px", cursor: "pointer", "text-align": "left", display: "flex", "justify-content": "space-between", "align-items": "center" }}
      >
        <span>{props.value}</span>
        <ChevronDown size={8} />
      </button>
      <Show when={open()}>
        <div
          style={{ position: "absolute", top: "100%", left: "0", "margin-top": "2px", width: "120px", background: "var(--color-surface)", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", "box-shadow": "0 4px 8px rgba(0,0,0,0.15)", "z-index": "150", padding: "4px" }}
        >
          <input
            type="text"
            placeholder="Search..."
            value={search()}
            onInput={(e) => setSearch(e.currentTarget.value)}
            style={{ width: "100%", padding: "3px 6px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "10px", outline: "none", "margin-bottom": "4px" }}
          />
          <div style={{ "max-height": `${VISIBLE_ITEMS * 24}px`, overflow: "auto" }}>
            <For each={filtered()}>
              {(type) => (
                <button
                  class="menu-item"
                  onClick={() => { props.onChange(type); setOpen(false); setSearch(""); }}
                  style={{ display: "block", width: "100%", padding: "4px 6px", border: "none", background: type === props.value ? "var(--color-border)" : "none", color: "var(--color-text)", cursor: "pointer", "border-radius": "var(--radius-sm)", "font-size": "10px", "text-align": "left" }}
                >
                  {type}
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  );
};

export default TableEditor;
