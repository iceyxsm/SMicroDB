import type { Component } from "solid-js";
import type { Position } from "@core/types";

interface RelationshipEdgeProps {
  start: Position;
  end: Position;
  selected: boolean;
}

const RelationshipEdge: Component<RelationshipEdgeProps> = (props) => {
  const pathData = () => {
    const { start, end } = props;
    const midX = (start.x + end.x) / 2;
    return `M ${start.x} ${start.y} C ${midX} ${start.y}, ${midX} ${end.y}, ${end.x} ${end.y}`;
  };

  return (
    <path
      d={pathData()}
      fill="none"
      stroke={props.selected ? "var(--color-primary)" : "var(--color-text-muted)"}
      stroke-width={props.selected ? 2 : 1.5}
    />
  );
};

export default RelationshipEdge;
