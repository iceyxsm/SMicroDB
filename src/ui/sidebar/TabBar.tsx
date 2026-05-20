import { type Component, createSignal, For, Show } from "solid-js";
import { ChevronLeft, ChevronRight } from "lucide-solid";

interface TabInfo {
  id: string;
  label: string;
  count: () => number;
}

interface TabBarProps {
  activeTab: string;
  onTabChange: (id: string) => void;
  tabs: TabInfo[];
}

const VISIBLE_COUNT = 3;

const TabBar: Component<TabBarProps> = (props) => {
  const [startIndex, setStartIndex] = createSignal(0);
  const [overflowOpen, setOverflowOpen] = createSignal(false);

  const visibleTabs = () => props.tabs.slice(startIndex(), startIndex() + VISIBLE_COUNT);
  const hasLeft = () => startIndex() > 0;
  const hasRight = () => startIndex() + VISIBLE_COUNT < props.tabs.length;
  const overflowTabs = () => props.tabs.slice(startIndex() + VISIBLE_COUNT);

  function scrollLeft() {
    setStartIndex(Math.max(0, startIndex() - 1));
  }

  function scrollRight() {
    setOverflowOpen(!overflowOpen());
  }

  return (
    <div style={{ display: "flex", "align-items": "center", "border-bottom": "1px solid var(--color-border)", "flex-shrink": "0", position: "relative" }}>
      <Show when={hasLeft()}>
        <button
          onClick={scrollLeft}
          style={{ display: "flex", border: "none", background: "none", color: "var(--color-text-muted)", cursor: "pointer", padding: "8px 4px" }}
        >
          <ChevronLeft size={14} />
        </button>
      </Show>

      <div style={{ display: "flex", flex: "1", overflow: "hidden" }}>
        <For each={visibleTabs()}>
          {(tab) => (
            <button
              onClick={() => props.onTabChange(tab.id)}
              style={{
                padding: "8px 12px",
                border: "none",
                background: "none",
                color: props.activeTab === tab.id ? "var(--color-primary)" : "var(--color-text-muted)",
                "font-size": "11px",
                "font-weight": props.activeTab === tab.id ? "600" : "400",
                cursor: "pointer",
                "white-space": "nowrap",
                "border-bottom": props.activeTab === tab.id ? "2px solid var(--color-primary)" : "2px solid transparent",
              }}
            >
              {tab.label} ({tab.count()})
            </button>
          )}
        </For>
      </div>

      <Show when={hasRight()}>
        <button
          onClick={scrollRight}
          style={{ display: "flex", border: "none", background: "none", color: "var(--color-text-muted)", cursor: "pointer", padding: "8px 4px" }}
        >
          <ChevronRight size={14} />
        </button>
      </Show>

      <Show when={overflowOpen()}>
        <div
          style={{
            position: "absolute",
            top: "100%",
            right: "0",
            "margin-top": "4px",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            "border-radius": "var(--radius-md)",
            "box-shadow": "0 4px 12px rgba(0,0,0,0.15)",
            "z-index": "100",
            padding: "4px",
            "min-width": "120px",
          }}
          onMouseLeave={() => setOverflowOpen(false)}
        >
          <For each={overflowTabs()}>
            {(tab) => (
              <button
                onClick={() => { props.onTabChange(tab.id); setOverflowOpen(false); }}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "6px 8px",
                  border: "none",
                  background: props.activeTab === tab.id ? "var(--color-border)" : "none",
                  color: "var(--color-text)",
                  cursor: "pointer",
                  "border-radius": "var(--radius-sm)",
                  "font-size": "11px",
                  "text-align": "left",
                }}
              >
                {tab.label} ({tab.count()})
              </button>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
};

export default TabBar;
