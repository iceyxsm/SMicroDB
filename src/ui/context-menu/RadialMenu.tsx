import { type Component, For, createSignal } from "solid-js";
import { Trash2, Copy, AlignCenter, Plus, Palette, Layers } from "lucide-solid";

interface RadialMenuItem {
  icon: any;
  label: string;
  action: () => void;
}

interface RadialMenuProps {
  x: number;
  y: number;
  items: RadialMenuItem[];
  onClose: () => void;
}

const INNER_RADIUS = 30;
const OUTER_RADIUS = 80;
const SVG_SIZE = OUTER_RADIUS * 2 + 20;
const CENTER = SVG_SIZE / 2;

function polarToCartesian(cx: number, cy: number, radius: number, angle: number) {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function sectorPath(startAngle: number, endAngle: number): string {
  const innerStart = polarToCartesian(CENTER, CENTER, INNER_RADIUS, startAngle);
  const innerEnd = polarToCartesian(CENTER, CENTER, INNER_RADIUS, endAngle);
  const outerStart = polarToCartesian(CENTER, CENTER, OUTER_RADIUS, startAngle);
  const outerEnd = polarToCartesian(CENTER, CENTER, OUTER_RADIUS, endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${innerStart.x} ${innerStart.y}`,
    `L ${outerStart.x} ${outerStart.y}`,
    `A ${OUTER_RADIUS} ${OUTER_RADIUS} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${INNER_RADIUS} ${INNER_RADIUS} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
}

const RadialMenu: Component<RadialMenuProps> = (props) => {
  const [hoveredIndex, setHoveredIndex] = createSignal<number | null>(null);

  const GAP = 0;
  const sliceAngle = () => (Math.PI * 2) / props.items.length;

  function getIndexFromMouse(clientX: number, clientY: number): number | null {
    const dx = clientX - props.x;
    const dy = clientY - props.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < INNER_RADIUS * 0.5) return null;
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    return Math.floor(angle / sliceAngle()) % props.items.length;
  }

  function handleMouseMove(e: MouseEvent) {
    setHoveredIndex(getIndexFromMouse(e.clientX, e.clientY));
  }

  function handleClick(e: MouseEvent) {
    const idx = getIndexFromMouse(e.clientX, e.clientY);
    if (idx !== null) {
      props.items[idx].action();
    }
    props.onClose();
  }

  return (
    <div
      style={{ position: "fixed", inset: "0", "z-index": "250" }}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      onContextMenu={(e) => { e.preventDefault(); props.onClose(); }}
    >
      <svg
        width={SVG_SIZE}
        height={SVG_SIZE}
        style={{
          position: "absolute",
          left: `${props.x - CENTER}px`,
          top: `${props.y - CENTER}px`,
          filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.2))",
        }}
      >
        <For each={props.items}>
          {(item, i) => {
            const startAngle = () => i() * sliceAngle() - Math.PI / 2 + GAP;
            const endAngle = () => (i() + 1) * sliceAngle() - Math.PI / 2 - GAP;
            const midAngle = () => (startAngle() + endAngle()) / 2;
            const labelPos = () => polarToCartesian(CENTER, CENTER, (INNER_RADIUS + OUTER_RADIUS) / 2, midAngle());

            return (
              <g
                style={{ cursor: "pointer" }}
              >
                <path
                  d={sectorPath(startAngle(), endAngle())}
                  fill={hoveredIndex() === i() ? "var(--color-primary)" : "var(--color-surface)"}
                  stroke="var(--color-border)"
                  stroke-width="1"
                />
                <text
                  x={labelPos().x}
                  y={labelPos().y}
                  text-anchor="middle"
                  dominant-baseline="middle"
                  fill={hoveredIndex() === i() ? "#fff" : "var(--color-text)"}
                  font-size="9"
                  font-family="var(--font-sans)"
                >
                  {item.label}
                </text>
              </g>
            );
          }}
        </For>

        <circle
          cx={CENTER}
          cy={CENTER}
          r={INNER_RADIUS - 2}
          fill="var(--color-bg)"
          stroke="var(--color-border)"
          stroke-width="1"
        />
      </svg>
    </div>
  );
};

export default RadialMenu;

export function getCanvasMenuItems(options: {
  onDelete: () => void;
  onDuplicate: () => void;
  onArrange: () => void;
  onAddTable: () => void;
  onColor: () => void;
  onBringFront: () => void;
}): RadialMenuItem[] {
  return [
    { icon: <Plus size={16} />, label: "Add", action: options.onAddTable },
    { icon: <Copy size={16} />, label: "Copy", action: options.onDuplicate },
    { icon: <AlignCenter size={16} />, label: "Arrange", action: options.onArrange },
    { icon: <Palette size={16} />, label: "Color", action: options.onColor },
    { icon: <Layers size={16} />, label: "Front", action: options.onBringFront },
    { icon: <Trash2 size={16} />, label: "Delete", action: options.onDelete },
  ];
}
