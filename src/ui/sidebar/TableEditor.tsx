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
  const [indicesOpen, setIndicesOpen] = createSignal(false);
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

  function removeIndex(indexId: string) {
    const updated = props.table.indexes.filter((i) => i.id !== indexId);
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
          <ColumnRow
            col={col}
            index={index()}
            colDragIndex={colDragIndex()}
            colDragOverIndex={colDragOverIndex()}
            columnOptions={columnOptions()}
            setColDragIndex={setColDragIndex}
            setColDragOverIndex={setColDragOverIndex}
            setColumnOptions={setColumnOptions}
            reorderColumns={reorderColumns}
            updateColumn={updateColumn}
            removeColumn={removeColumn}
          />
        )}
      </For>

      <IndicesSection
        indexes={props.table.indexes}
        indicesOpen={indicesOpen()}
        setIndicesOpen={setIndicesOpen}
        removeIndex={removeIndex}
      />

      <CommentSection
        comment={props.table.comment}
        commentOpen={commentOpen()}
        setCommentOpen={setCommentOpen}
        updateComment={updateComment}
      />

      <EditorActions
        color={props.table.color}
        updateColor={updateColor}
        addIndex={addIndex}
        addColumn={addColumn}
        deleteTable={deleteTable}
      />
    </div>
  );
};

interface ColumnRowProps {
  col: Column;
  index: number;
  colDragIndex: number | null;
  colDragOverIndex: number | null;
  columnOptions: string | null;
  setColDragIndex: (v: number | null) => void;
  setColDragOverIndex: (v: number | null) => void;
  setColumnOptions: (v: string | null) => void;
  reorderColumns: (from: number, to: number) => void;
  updateColumn: (colId: string, updates: Partial<Column>) => void;
  removeColumn: (colId: string) => void;
}

const ColumnRow: Component<ColumnRowProps> = (props) => {
  function handleDragEnd() {
    const from = props.colDragIndex;
    const to = props.colDragOverIndex;
    if (from !== null && to !== null && from !== to) {
      props.reorderColumns(from, to);
    }
    props.setColDragIndex(null);
    props.setColDragOverIndex(null);
  }

  return (
    <div
      draggable={true}
      onDragStart={() => props.setColDragIndex(props.index)}
      onDragOver={(e) => { e.preventDefault(); props.setColDragOverIndex(props.index); }}
      onDrop={(e) => e.preventDefault()}
      onDragEnd={handleDragEnd}
      style={{ display: "flex", "align-items": "center", gap: "4px", "margin-bottom": "4px", position: "relative", opacity: props.colDragIndex === props.index ? "0.5" : "1", "border-top": props.colDragOverIndex === props.index && props.colDragIndex !== props.index ? "2px solid var(--color-primary)" : "2px solid transparent" }}
    >
      <GripVertical size={10} color="var(--color-text-muted)" style={{ cursor: "grab", "flex-shrink": "0" }} />
      <input
        type="text"
        value={props.col.name}
        placeholder="Name"
        onInput={(e) => props.updateColumn(props.col.id, { name: e.currentTarget.value })}
        style={{ flex: "1", padding: "3px 6px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "11px", "min-width": "0", outline: "none" }}
      />
      <TypeSelect value={props.col.type} types={TYPES} onChange={(type) => props.updateColumn(props.col.id, { type })} />
      <button
        onClick={() => props.updateColumn(props.col.id, { nullable: !props.col.nullable })}
        title="Nullable"
        style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "20px", height: "20px", padding: "0", border: "none", background: props.col.nullable ? "var(--color-warning)" : "var(--color-border)", color: "#fff", "border-radius": "var(--radius-sm)", cursor: "pointer", "font-size": "11px", "font-weight": "700" }}
      >
        ?
      </button>
      <button
        onClick={() => props.updateColumn(props.col.id, { primaryKey: !props.col.primaryKey })}
        title="Primary Key"
        style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "20px", height: "20px", padding: "0", border: "none", background: props.col.primaryKey ? "var(--color-primary)" : "var(--color-border)", color: "#fff", "border-radius": "var(--radius-sm)", cursor: "pointer" }}
      >
        <Key size={11} />
      </button>
      <button
        onClick={() => props.setColumnOptions(props.columnOptions === props.col.id ? null : props.col.id)}
        title="More options"
        style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "20px", height: "20px", padding: "0", border: "1px solid var(--color-border)", background: "none", color: "var(--color-text-muted)", cursor: "pointer", "border-radius": "var(--radius-sm)" }}
      >
        <MoreHorizontal size={11} />
      </button>
      <Show when={props.columnOptions === props.col.id}>
        <ColumnOptionsPopup
          column={props.col}
          onUpdate={(updates) => props.updateColumn(props.col.id, updates)}
          onDelete={() => { props.removeColumn(props.col.id); props.setColumnOptions(null); }}
          onClose={() => props.setColumnOptions(null)}
        />
      </Show>
    </div>
  );
};

interface IndicesSectionProps {
  indexes: Index[];
  indicesOpen: boolean;
  setIndicesOpen: (v: boolean) => void;
  removeIndex: (id: string) => void;
}

const IndicesSection: Component<IndicesSectionProps> = (props) => {
  return (
    <div style={{ "margin-top": "8px", "margin-bottom": "8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)" }}>
      <button
        onClick={() => props.setIndicesOpen(!props.indicesOpen)}
        style={{ display: "flex", "align-items": "center", "justify-content": "space-between", width: "100%", padding: "6px 8px", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer", "font-size": "12px" }}
      >
        <span>Indices ({props.indexes.length})</span>
        {props.indicesOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      <Show when={props.indicesOpen}>
        <div style={{ padding: "0 8px 8px" }}>
          <Show when={props.indexes.length === 0}>
            <p style={{ "font-size": "11px", color: "var(--color-text-muted)", margin: "0" }}>No indices defined.</p>
          </Show>
          <For each={props.indexes}>
            {(idx) => (
              <div style={{ display: "flex", "align-items": "center", gap: "6px", padding: "4px 0" }}>
                <span style={{ flex: "1", "font-size": "11px", color: "var(--color-text)", overflow: "hidden", "text-overflow": "ellipsis", "white-space": "nowrap" }}>
                  {idx.name}
                  <span style={{ color: "var(--color-text-muted)", "margin-left": "4px" }}>
                    ({idx.type}{idx.unique ? ", unique" : ""})
                  </span>
                </span>
                <button
                  onClick={() => props.removeIndex(idx.id)}
                  title="Remove index"
                  style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "18px", height: "18px", padding: "0", border: "none", background: "none", color: "var(--color-danger)", cursor: "pointer", "border-radius": "var(--radius-sm)" }}
                >
                  <Trash2 size={10} />
                </button>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
};

interface CommentSectionProps {
  comment: string;
  commentOpen: boolean;
  setCommentOpen: (v: boolean) => void;
  updateComment: (v: string) => void;
}

const CommentSection: Component<CommentSectionProps> = (props) => {
  return (
    <div style={{ "margin-top": "8px", "margin-bottom": "8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)" }}>
      <button
        onClick={() => props.setCommentOpen(!props.commentOpen)}
        style={{ display: "flex", "align-items": "center", "justify-content": "space-between", width: "100%", padding: "6px 8px", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer", "font-size": "12px" }}
      >
        <span>Comment</span>
        {props.commentOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      <Show when={props.commentOpen}>
        <div style={{ padding: "0 8px 8px" }}>
          <textarea
            value={props.comment}
            placeholder="Table comment..."
            onInput={(e) => props.updateComment(e.currentTarget.value)}
            style={{ width: "100%", padding: "6px 8px", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", background: "var(--color-bg)", color: "var(--color-text)", "font-size": "11px", outline: "none", resize: "vertical", "min-height": "48px", "font-family": "inherit" }}
          />
        </div>
      </Show>
    </div>
  );
};

interface EditorActionsProps {
  color: string;
  updateColor: (v: string) => void;
  addIndex: () => void;
  addColumn: () => void;
  deleteTable: () => void;
}

const EditorActions: Component<EditorActionsProps> = (props) => {
  return (
    <div style={{ display: "flex", "align-items": "center", gap: "8px", "margin-top": "8px" }}>
      <input
        type="color"
        value={props.color || "#6366f1"}
        onInput={(e) => props.updateColor(e.currentTarget.value)}
        title="Table color"
        style={{ width: "28px", height: "28px", border: "none", "border-radius": "50%", cursor: "pointer", padding: "0", background: "none" }}
      />
      <button
        onClick={props.addIndex}
        style={{ padding: "6px 12px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.08)", color: "var(--color-text)", cursor: "pointer", "border-radius": "var(--radius-sm)", "font-size": "11px", "white-space": "nowrap" }}
      >
        Add index
      </button>
      <button
        onClick={props.addColumn}
        style={{ padding: "6px 12px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.08)", color: "var(--color-text)", cursor: "pointer", "border-radius": "var(--radius-sm)", "font-size": "11px", "white-space": "nowrap" }}
      >
        Add field
      </button>
      <button
        onClick={props.deleteTable}
        title="Delete table"
        style={{ display: "flex", "align-items": "center", "justify-content": "center", width: "28px", height: "28px", padding: "0", border: "1px solid var(--color-border)", background: "rgba(239,68,68,0.12)", color: "var(--color-danger)", cursor: "pointer", "border-radius": "var(--radius-sm)", "margin-left": "auto" }}
      >
        <Trash2 size={14} />
      </button>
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
        border: "1px solid var(--color-border)",
        "border-radius": "var(--radius-md)",
        "box-shadow": "0 8px 24px rgba(0,0,0,0.4)",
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
        <div style={{ position: "absolute", top: "100%", left: "0", "margin-top": "2px", width: "120px", background: "var(--color-surface)", border: "1px solid var(--color-border)", "border-radius": "var(--radius-sm)", "box-shadow": "0 4px 8px rgba(0,0,0,0.15)", "z-index": "150", padding: "4px" }}>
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
