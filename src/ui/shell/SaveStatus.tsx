import { type Component, createSignal, createEffect, onCleanup } from "solid-js";
import { schemaStore } from "@engine/schema-store";
import { IndexedDBAdapter } from "@persistence/indexeddb";

const DEBOUNCE_MS = 500;

const adapter = new IndexedDBAdapter();

const [lastSaved, setLastSaved] = createSignal<number | null>(null);
const [hasChanges, setHasChanges] = createSignal(false);
let lastSavedSnapshot = "";
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function getSnapshot(): string {
  return JSON.stringify(schemaStore.state);
}

async function saveNow() {
  const schema = schemaStore.state;
  await adapter.save({
    schema,
    diagram: { id: schema.id, name: schema.name, viewport: { offset: { x: 0, y: 0 }, zoom: 1 }, tableNodes: [], subjectAreas: [], notes: [] },
  });
  lastSavedSnapshot = getSnapshot();
  setLastSaved(Date.now());
  setHasChanges(false);
}

export function useSaveStatus() {
  createEffect(() => {
    const current = getSnapshot();
    const changed = current !== lastSavedSnapshot;
    setHasChanges(changed);

    if (!changed) return;

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => saveNow(), DEBOUNCE_MS);
  });

  onCleanup(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
  });
}

const SaveStatus: Component = () => {
  useSaveStatus();

  const formatTime = () => {
    const ts = lastSaved();
    if (!ts) return "No changes";
    return `Last saved ${new Date(ts).toLocaleString()}`;
  };

  return (
    <span
      style={{
        "font-size": "11px",
        color: "var(--color-text-muted)",
        padding: "4px 8px",
        "border-radius": "var(--radius-sm)",
        border: "1px solid var(--color-border)",
      }}
    >
      {hasChanges() ? "Unsaved changes" : formatTime()}
    </span>
  );
};

export default SaveStatus;
