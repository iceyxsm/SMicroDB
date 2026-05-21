import { type Component, createSignal } from "solid-js";
import type { Cardinality, Position } from "@core/types";

interface RelationshipEdgeProps {
  start: Position;
  end: Position;
  selected: boolean;
  cardinality: Cardinality;
}

function buildBezierPath(start: Position, end: Position): string {
  const dx = Math.abs(end.x - start.x);
  const cpOffset = Math.max(dx * 0.4, 40);
  const cp1x = start.x + cpOffset;
  const cp2x = end.x - cpOffset;
  return `M ${start.x} ${start.y} C ${cp1x} ${start.y}, ${cp2x} ${end.y}, ${end.x} ${end.y}`;
}

function crowsFootMarker(tip: Position, fromRight: boolean): string {
  const dir = fromRight ? -1 : 1;
  const len = 12;
  const spread = 8;
  const x1 = tip.x + dir * len;
  const y1 = tip.y - spread;
  const x2 = tip.x + dir * len;
  const y2 = tip.y + spread;
  return `M ${x1} ${y1} L ${tip.x} ${tip.y} L ${x2} ${y2}`;
}

function oneMarker(tip: Position, fromRight: boolean): string {
  const dir = fromRight ? -1 : 1;
  const offset = 10;
  const spread = 7;
  const x = tip.x + dir * offset;
  return `M ${x} ${tip.y - spread} L ${x} ${tip.y + spread}`;
}

const RelationshipEdge: Component<RelationshipEdgeProps> = (props) => {
  const [hovered, setHovered] = createSignal(false);

  const pathData = () => buildBezierPath(props.start, props.end);

  const strokeColor = () => {
    if (props.selected) return "var(--color-primary)";
    if (hovered()) return "#888";
    return "#666";
  };

  const sourceIsLeft = () => props.start.x <= props.end.x;

  const sourceMarker = () => {
    const isMany = props.cardinality === "many-to-many";
    if (isMany) return crowsFootMarker(props.start, !sourceIsLeft());
    return oneMarker(props.start, !sourceIsLeft());
  };

  const targetMarker = () => {
    const isMany = props.cardinality === "one-to-many" || props.cardinality === "many-to-many";
    if (isMany) return crowsFootMarker(props.end, sourceIsLeft());
    return oneMarker(props.end, sourceIsLeft());
  };

  return (
    <g
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      style={{ transition: "opacity 0.15s ease" }}
    >
      <path
        d={pathData()}
        fill="none"
        stroke="transparent"
        stroke-width={12}
        style={{ cursor: "pointer" }}
      />
      <path
        d={pathData()}
        fill="none"
        stroke={strokeColor()}
        stroke-width={props.selected ? 2.5 : 1.8}
        style={{ transition: "stroke 0.15s ease, stroke-width 0.15s ease" }}
      />
      <path
        d={sourceMarker()}
        fill="none"
        stroke={strokeColor()}
        stroke-width={props.selected ? 2.5 : 1.8}
        stroke-linecap="round"
      />
      <path
        d={targetMarker()}
        fill="none"
        stroke={strokeColor()}
        stroke-width={props.selected ? 2.5 : 1.8}
        stroke-linecap="round"
      />
    </g>
  );
};

export default RelationshipEdge;
