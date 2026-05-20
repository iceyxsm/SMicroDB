import { type Component, Show } from "solid-js";
import { Minus, Plus, X } from "lucide-solid";
import { useUIScale } from "@ui/settings/ui-scale";
import { useMaxOpenTables } from "@ui/settings/max-open-tables";

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
}

const SettingsPanel: Component<SettingsPanelProps> = (props) => {
  const { uiScale, set, increase, decrease, reset, SCALE_MIN, SCALE_MAX } = useUIScale();
  const { maxOpenTables, set: setMaxOpen, increase: incMaxOpen, decrease: decMaxOpen, MIN_VALUE, MAX_VALUE } = useMaxOpenTables();

  function handleSlider(e: Event) {
    const value = parseInt((e.target as HTMLInputElement).value, 10);
    set(value);
  }

  return (
    <Show when={props.open}>
      <div
        style={{
          position: "fixed",
          inset: "0",
          display: "flex",
          "align-items": "center",
          "justify-content": "center",
          background: "rgba(0,0,0,0.4)",
          "z-index": "300",
        }}
        onClick={props.onClose}
      >
        <div
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            "border-radius": "var(--radius-lg)",
            "box-shadow": "0 8px 24px rgba(0,0,0,0.2)",
            padding: "20px 24px",
            width: "280px",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "flex", "justify-content": "space-between", "align-items": "center", "margin-bottom": "16px" }}>
            <span style={{ "font-weight": "600", "font-size": "14px" }}>Settings</span>
            <button
              onClick={props.onClose}
              style={{ display: "flex", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer" }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ "margin-bottom": "8px", "font-size": "12px", "font-weight": "500" }}>
            UI Scale
          </div>
          <div style={{ display: "flex", "align-items": "center", gap: "8px" }}>
            <button
              onClick={decrease}
              style={{ display: "flex", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer" }}
            >
              <Minus size={14} />
            </button>

            <input
              type="range"
              min={SCALE_MIN}
              max={SCALE_MAX}
              value={uiScale()}
              onInput={handleSlider}
              style={{ flex: "1", cursor: "pointer" }}
            />

            <button
              onClick={increase}
              style={{ display: "flex", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer" }}
            >
              <Plus size={14} />
            </button>

            <span style={{ "font-size": "11px", color: "var(--color-text-muted)", "min-width": "36px", "text-align": "center" }}>
              {uiScale()}%
            </span>
          </div>

          <button
            onClick={reset}
            style={{
              "margin-top": "12px",
              padding: "4px 8px",
              border: "1px solid var(--color-border)",
              background: "none",
              color: "var(--color-text)",
              cursor: "pointer",
              "border-radius": "var(--radius-sm)",
              "font-size": "11px",
            }}
          >
            Reset to 100%
          </button>

          <div style={{ "margin-top": "20px", "border-top": "1px solid var(--color-border)", "padding-top": "16px" }}>
            <div style={{ "margin-bottom": "8px", "font-size": "12px", "font-weight": "500" }}>
              Max Open Tables
            </div>
            <div style={{ display: "flex", "align-items": "center", gap: "8px" }}>
              <button
                onClick={decMaxOpen}
                style={{ display: "flex", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer" }}
              >
                <Minus size={14} />
              </button>

              <input
                type="range"
                min={MIN_VALUE}
                max={MAX_VALUE}
                value={maxOpenTables()}
                onInput={(e) => setMaxOpen(parseInt((e.target as HTMLInputElement).value, 10))}
                style={{ flex: "1", cursor: "pointer" }}
              />

              <button
                onClick={incMaxOpen}
                style={{ display: "flex", border: "none", background: "none", color: "var(--color-text)", cursor: "pointer" }}
              >
                <Plus size={14} />
              </button>

              <span style={{ "font-size": "11px", color: "var(--color-text-muted)", "min-width": "20px", "text-align": "center" }}>
                {maxOpenTables()}
              </span>
            </div>
            <p style={{ "font-size": "10px", color: "var(--color-text-muted)", "margin-top": "4px" }}>
              How many tables can be expanded at once in the sidebar.
            </p>
          </div>
        </div>
      </div>
    </Show>
  );
};

export default SettingsPanel;
