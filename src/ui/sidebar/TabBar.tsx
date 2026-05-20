import { type Component, createSignal, For } from "solid-js";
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

const VISIBLE_COUNT = 2;

const TabBar: Component<TabBarProps> = (props) => {
  const [startIndex, setStartIndex] = createSignal(0);

  const visibleTabs = () => props.tabs.slice(startIndex(), startIndex() + VISIBLE_COUNT);
  const hasLeft = () => startIndex() > 0;
  const hasRight = () => startIndex() + VISIBLE_COUNT < props.tabs.length;

  function scrollLeft() {
    setStartIndex(Math.max(0, startIndex() - 1));
  }

  function scrollRight() {
    if (hasRight()) {
      setStartIndex(startIndex() + 1);
    }
  }

  return (
    <div style={{ display: "flex", "align-items": "center", "border-bottom": "1px solid var(--color-border)", "flex-shrink": "0", position: "relative" }}>
      <button
        onClick={scrollLeft}
        disabled={!hasLeft()}
        style={{ display: "flex", border: "none", background: "none", color: hasLeft() ? "var(--color-text)" : "var(--color-text-muted)", cursor: hasLeft() ? "pointer" : "default", padding: "8px 4px", opacity: hasLeft() ? "1" : "0.3" }}
      >
        <ChevronLeft size={14} />
      </button>

      <div style={{ display: "flex", flex: "1", overflow: "hidden" }}>
        <For each={visibleTabs()}>
          {(tab) => (
            <button
              onClick={() => props.onTabChange(tab.id)}
              style={{
                padding: "8px 12px",
                border: props.activeTab === tab.id ? "1px solid var(--color-border)" : "1px solid transparent",
                "border-bottom": "none",
                background: "none",
                color: props.activeTab === tab.id ? "var(--color-text)" : "var(--color-text-muted)",
                "font-size": "11px",
                "font-weight": props.activeTab === tab.id ? "600" : "400",
                cursor: "pointer",
                "white-space": "nowrap",
                "border-radius": "var(--radius-sm) var(--radius-sm) 0 0",
              }}
            >
              {tab.label} ({tab.count()})
            </button>
          )}
        </For>
      </div>

      <button
        onClick={scrollRight}
        disabled={!hasRight()}
        style={{ display: "flex", border: "none", background: "none", color: hasRight() ? "var(--color-text)" : "var(--color-text-muted)", cursor: hasRight() ? "pointer" : "default", padding: "8px 4px", opacity: hasRight() ? "1" : "0.3" }}
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
};

export default TabBar;
