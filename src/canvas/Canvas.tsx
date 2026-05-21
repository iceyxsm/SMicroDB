import { type Component, createSignal, For, Show } from "solid-js";
import { schemaStore } from "@engine/schema-store";
import { diagramStore } from "@engine/diagram-store";
import { viewportStore } from "@engine/viewport-store";
import { TableNode, type ConnectDragInfo } from "@canvas/nodes";
import { RelationshipEdge } from "@canvas/edges";
import type { Position, Relationship } from "@core/types";

const ZOOM_IN_FACTOR = 1.1;
const ZOOM_OUT_FACTOR = 0.9;
const GRID_SIZE = 20;
const TABLE_MIN_WIDTH = 200;
const COLOR_BAR_HEIGHT = 8;
const TITLE_HEIGHT = 37;
const COLUMN_ROW_HEIGHT = 33;
const COLUMN_ROW_CENTER = 16;

interface CanvasProps {
  showGrid?: boolean;
  onContextMenu?: (x: number, y: number) => void;
}

interface SelectRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface ConnectState {
  sourceTableId: string;
  sourceColumnId: string;
  startPos: Position;
}

function rectsIntersect(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number }
): boolean {
  return a.right >= b.left && a.left <= b.right && a.bottom >= b.top && a.top <= b.bottom;
}

function getColumnY(tableY: number, columnIndex: number): number {
  return tableY + COLOR_BAR_HEIGHT + TITLE_HEIGHT + (columnIndex * COLUMN_ROW_HEIGHT) + COLUMN_ROW_CENTER;
}

function computeEdgePositions(rel: Relationship): { start: Position; end: Position } | null {
  const sourceNode = diagramStore.getNode(rel.sourceTableId);
  const targetNode = diagramStore.getNode(rel.targetTableId);
  if (!sourceNode || !targetNode) return null;

  const sourceTable = schemaStore.state.tables.find((t) => t.id === rel.sourceTableId);
  const targetTable = schemaStore.state.tables.find((t) => t.id === rel.targetTableId);
  if (!sourceTable || !targetTable) return null;

  const sourceColIndex = sourceTable.columns.findIndex((c) => c.id === rel.sourceColumnId);
  const targetColIndex = targetTable.columns.findIndex((c) => c.id === rel.targetColumnId);
  if (sourceColIndex === -1 || targetColIndex === -1) return null;

  const sourceY = getColumnY(sourceNode.position.y, sourceColIndex);
  const targetY = getColumnY(targetNode.position.y, targetColIndex);

  const sourceRight = sourceNode.position.x + TABLE_MIN_WIDTH;
  const targetLeft = targetNode.position.x;

  if (targetLeft >= sourceNode.position.x) {
    return { start: { x: sourceRight, y: sourceY }, end: { x: targetLeft, y: targetY } };
  }
  return { start: { x: sourceNode.position.x, y: sourceY }, end: { x: targetNode.position.x + TABLE_MIN_WIDTH, y: targetY } };
}

const Canvas: Component<CanvasProps> = (props) => {
  let canvasRef: HTMLDivElement | undefined;

  const [isPanning, setIsPanning] = createSignal(false);
  const [panStart, setPanStart] = createSignal({ x: 0, y: 0 });
  const [draggingTable, setDraggingTable] = createSignal<string | null>(null);
  const [dragOffset, setDragOffset] = createSignal({ x: 0, y: 0 });
  const [selectRect, setSelectRect] = createSignal<SelectRect | null>(null);
  const [selectStart, setSelectStart] = createSignal({ x: 0, y: 0 });
  const [hoveredByRect, setHoveredByRect] = createSignal<string[]>([]);
  const [connecting, setConnecting] = createSignal<ConnectState | null>(null);
  const [connectMousePos, setConnectMousePos] = createSignal<Position>({ x: 0, y: 0 });

  const handleWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey) {
      viewportStore.zoomBy(e.deltaY > 0 ? ZOOM_OUT_FACTOR : ZOOM_IN_FACTOR);
    } else {
      viewportStore.pan(-e.deltaX, -e.deltaY);
    }
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (draggingTable()) return;
    if (connecting()) return;
    if (e.button === 2) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    if (e.shiftKey) {
      setSelectStart({ x: e.clientX, y: e.clientY });
      setSelectRect({ x1: e.clientX, y1: e.clientY, x2: e.clientX, y2: e.clientY });
      return;
    }

    setIsPanning(true);
    const v = viewportStore.viewport;
    setPanStart({ x: e.clientX - v.offset.x, y: e.clientY - v.offset.y });
    diagramStore.select(null);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (connecting()) {
      const v = viewportStore.viewport;
      const x = (e.clientX - v.offset.x) / v.zoom;
      const y = (e.clientY - v.offset.y) / v.zoom;
      setConnectMousePos({ x, y });
      return;
    }

    if (selectRect()) {
      updateSelectRect(e);
      return;
    }
    if (draggingTable()) {
      const v = viewportStore.viewport;
      const x = (e.clientX - dragOffset().x - v.offset.x) / v.zoom;
      const y = (e.clientY - dragOffset().y - v.offset.y) / v.zoom;
      diagramStore.moveNode(draggingTable()!, { x, y });
      return;
    }
    if (!isPanning()) return;
    viewportStore.setOffset(e.clientX - panStart().x, e.clientY - panStart().y);
  };

  const updateSelectRect = (e: PointerEvent) => {
    const newRect = { x1: selectStart().x, y1: selectStart().y, x2: e.clientX, y2: e.clientY };
    setSelectRect(newRect);

    if (canvasRef) {
      const selBounds = {
        left: Math.min(newRect.x1, newRect.x2),
        top: Math.min(newRect.y1, newRect.y2),
        right: Math.max(newRect.x1, newRect.x2),
        bottom: Math.max(newRect.y1, newRect.y2),
      };
      const hovered: string[] = [];
      canvasRef.querySelectorAll("[data-table-id]").forEach((el) => {
        const domRect = el.getBoundingClientRect();
        if (rectsIntersect(selBounds, { left: domRect.left, top: domRect.top, right: domRect.right, bottom: domRect.bottom })) {
          const id = el.getAttribute("data-table-id");
          if (id) hovered.push(id);
        }
      });
      setHoveredByRect(hovered);
    }
  };

  const handlePointerUp = () => {
    if (connecting()) {
      setConnecting(null);
      return;
    }

    if (selectRect()) {
      finalizeSelection();
      return;
    }
    setIsPanning(false);
    setDraggingTable(null);
  };

  const finalizeSelection = () => {
    const rect = selectRect()!;
    const selectionBounds = {
      left: Math.min(rect.x1, rect.x2),
      top: Math.min(rect.y1, rect.y2),
      right: Math.max(rect.x1, rect.x2),
      bottom: Math.max(rect.y1, rect.y2),
    };

    const selected: string[] = [];
    if (canvasRef) {
      canvasRef.querySelectorAll("[data-table-id]").forEach((el) => {
        const domRect = el.getBoundingClientRect();
        if (rectsIntersect(selectionBounds, { left: domRect.left, top: domRect.top, right: domRect.right, bottom: domRect.bottom })) {
          const tableId = el.getAttribute("data-table-id");
          if (tableId) selected.push(tableId);
        }
      });
    }

    diagramStore.selectMultiple(selected);
    setSelectRect(null);
    setHoveredByRect([]);
  };

  const handleTablePointerDown = (tableId: string, e: PointerEvent) => {
    e.stopPropagation();
    const node = diagramStore.getNode(tableId);
    if (!node) return;
    const v = viewportStore.viewport;
    setDraggingTable(tableId);
    setDragOffset({
      x: e.clientX - (node.position.x * v.zoom + v.offset.x),
      y: e.clientY - (node.position.y * v.zoom + v.offset.y),
    });

    if (e.ctrlKey || e.metaKey) {
      diagramStore.addToSelection(tableId);
    } else {
      diagramStore.select(tableId);
    }
  };

  const handleConnectStart = (info: ConnectDragInfo, e: PointerEvent) => {
    const node = diagramStore.getNode(info.tableId);
    const table = schemaStore.state.tables.find((t) => t.id === info.tableId);
    if (!node || !table) return;

    const colIndex = table.columns.findIndex((c) => c.id === info.columnId);
    if (colIndex === -1) return;

    const y = getColumnY(node.position.y, colIndex);
    const x = node.position.x + TABLE_MIN_WIDTH;

    setConnecting({ sourceTableId: info.tableId, sourceColumnId: info.columnId, startPos: { x, y } });

    const v = viewportStore.viewport;
    setConnectMousePos({ x: (e.clientX - v.offset.x) / v.zoom, y: (e.clientY - v.offset.y) / v.zoom });
  };

  const handleConnectEnd = (info: ConnectDragInfo) => {
    const conn = connecting();
    if (!conn) return;
    if (conn.sourceTableId === info.tableId && conn.sourceColumnId === info.columnId) {
      setConnecting(null);
      return;
    }

    const relationship: Relationship = {
      id: crypto.randomUUID(),
      name: "",
      sourceTableId: conn.sourceTableId,
      sourceColumnId: conn.sourceColumnId,
      targetTableId: info.tableId,
      targetColumnId: info.columnId,
      cardinality: "one-to-many",
      onDelete: "NO ACTION",
      onUpdate: "NO ACTION",
    };
    schemaStore.addRelationship(relationship);
    setConnecting(null);
  };

  const previewPath = () => {
    const conn = connecting();
    if (!conn) return "";
    const start = conn.startPos;
    const end = connectMousePos();
    const dx = Math.abs(end.x - start.x);
    const cpOffset = Math.max(dx * 0.4, 40);
    return `M ${start.x} ${start.y} C ${start.x + cpOffset} ${start.y}, ${end.x - cpOffset} ${end.y}, ${end.x} ${end.y}`;
  };

  const gridStyle = () => {
    if (props.showGrid === false) return {};
    const v = viewportStore.viewport;
    return {
      "background-image": "radial-gradient(circle, var(--color-dots) 1px, transparent 1px)",
      "background-size": `${GRID_SIZE * v.zoom}px ${GRID_SIZE * v.zoom}px`,
      "background-position": `${v.offset.x}px ${v.offset.y}px`,
    };
  };

  const rectStyle = () => {
    const r = selectRect();
    if (!r || !canvasRef) return {};
    const bounds = canvasRef.getBoundingClientRect();
    const x = Math.min(r.x1, r.x2) - bounds.left;
    const y = Math.min(r.y1, r.y2) - bounds.top;
    const w = Math.abs(r.x2 - r.x1);
    const h = Math.abs(r.y2 - r.y1);
    return { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` };
  };

  return (
    <div
      ref={canvasRef}
      class="canvas"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onContextMenu={(e: MouseEvent) => { e.preventDefault(); props.onContextMenu?.(e.clientX, e.clientY); }}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "var(--color-bg)",
        cursor: connecting() ? "crosshair" : draggingTable() ? "grabbing" : isPanning() ? "grabbing" : selectRect() ? "crosshair" : "grab",
        "touch-action": "none",
        ...gridStyle(),
      }}
    >
      <div
        class="canvas-viewport"
        style={{
          transform: `translate(${viewportStore.viewport.offset.x}px, ${viewportStore.viewport.offset.y}px) scale(${viewportStore.viewport.zoom})`,
          "transform-origin": "0 0",
          position: "absolute",
          top: "0",
          left: "0",
        }}
      >
        <svg
          style={{ position: "absolute", top: "0", left: "0", width: "1px", height: "1px", overflow: "visible", "pointer-events": "none" }}
        >
          <g style={{ "pointer-events": "auto" }}>
            <For each={schemaStore.state.relationships}>
              {(rel) => {
                const positions = () => computeEdgePositions(rel);
                return (
                  <Show when={positions()}>
                    {(pos) => (
                      <RelationshipEdge
                        start={pos().start}
                        end={pos().end}
                        selected={false}
                        cardinality={rel.cardinality}
                      />
                    )}
                  </Show>
                );
              }}
            </For>
          </g>
          <Show when={connecting()}>
            <path
              d={previewPath()}
              fill="none"
              stroke="var(--color-primary)"
              stroke-width={1.8}
              stroke-dasharray="6 4"
              opacity={0.7}
            />
          </Show>
        </svg>

        <For each={diagramStore.state.nodes.filter((n) => !diagramStore.isHidden(n.tableId))}>
          {(node) => {
            const table = () => schemaStore.state.tables.find((t) => t.id === node.tableId);
            return (
              <div
                data-table-id={node.tableId}
                classList={{ "rect-hover": hoveredByRect().includes(node.tableId) }}
                onPointerDown={(e) => handleTablePointerDown(node.tableId, e)}
                style={{ position: "absolute", left: `${node.position.x}px`, top: `${node.position.y}px` }}
              >
                {table() && (
                  <TableNode
                    table={table()!}
                    position={{ x: 0, y: 0 }}
                    selected={diagramStore.isSelected(node.tableId)}
                    onSelect={() => diagramStore.select(node.tableId)}
                    onConnectStart={handleConnectStart}
                    onConnectEnd={handleConnectEnd}
                  />
                )}
              </div>
            );
          }}
        </For>
      </div>

      <Show when={selectRect()}>
        <div
          style={{
            position: "absolute",
            ...rectStyle(),
            border: "1px solid #3b82f6",
            background: "rgba(59, 130, 246, 0.1)",
            "pointer-events": "none",
            "z-index": "50",
          }}
        />
      </Show>
    </div>
  );
};

export default Canvas;
