import { createStore } from "solid-js/store";
import type { TableNode, Position } from "@core/types";

interface DiagramState {
  nodes: TableNode[];
  selectedIds: string[];
  hiddenIds: string[];
}

const [diagram, setDiagram] = createStore<DiagramState>({
  nodes: [],
  selectedIds: [],
  hiddenIds: [],
});

export const diagramStore = {
  get state() {
    return diagram;
  },

  addNode(tableId: string, position: Position) {
    setDiagram("nodes", (nodes) => [
      ...nodes,
      { tableId, position, collapsed: false, width: 220 },
    ]);
  },

  removeNode(tableId: string) {
    setDiagram("nodes", (nodes) => nodes.filter((n) => n.tableId !== tableId));
  },

  moveNode(tableId: string, position: Position) {
    setDiagram("nodes", (n) => n.tableId === tableId, "position", position);
  },

  select(tableId: string | null) {
    setDiagram("selectedIds", tableId ? [tableId] : []);
  },

  selectMultiple(tableIds: string[]) {
    setDiagram("selectedIds", tableIds);
  },

  addToSelection(tableId: string) {
    if (!diagram.selectedIds.includes(tableId)) {
      setDiagram("selectedIds", [...diagram.selectedIds, tableId]);
    }
  },

  isSelected(tableId: string): boolean {
    return diagram.selectedIds.includes(tableId);
  },

  getNode(tableId: string): TableNode | undefined {
    return diagram.nodes.find((n) => n.tableId === tableId);
  },

  clear() {
    setDiagram({ nodes: [], selectedIds: [], hiddenIds: [] });
  },

  toggleHidden(tableId: string) {
    if (diagram.hiddenIds.includes(tableId)) {
      setDiagram("hiddenIds", (ids) => ids.filter((id) => id !== tableId));
    } else {
      setDiagram("hiddenIds", (ids) => [...ids, tableId]);
    }
  },

  isHidden(tableId: string): boolean {
    return diagram.hiddenIds.includes(tableId);
  },
} as const;
