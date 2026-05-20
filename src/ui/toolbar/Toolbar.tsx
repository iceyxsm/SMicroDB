import { type Component, createSignal, Show } from "solid-js";
import {
  FilePlus,
  FolderOpen,
  Save,
  Download,
  Upload,
  Undo2,
  Redo2,
  ChevronDown,
  Settings,
  Pencil,
  Copy,
  Trash2,
  Scissors,
  ClipboardPaste,
  ZoomIn,
  ZoomOut,
  Maximize,
  Grid3x3,
  Bot,
  Terminal,
} from "lucide-solid";

interface ToolbarProps {
  onNew: () => void;
  onOpen: () => void;
  onSave: () => void;
  onImportSQL: () => void;
  onExportSQL: () => void;
  onExportJSON: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onCut: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDelete: () => void;
  onSelectAll: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onToggleGrid: () => void;
  onSettings: () => void;
  onMCPStart: () => void;
  onMCPStatus: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const Toolbar: Component<ToolbarProps> = (props) => {
  const [openMenu, setOpenMenu] = createSignal<string | null>(null);

  function toggleMenu(name: string) {
    setOpenMenu(openMenu() === name ? null : name);
  }

  function closeMenus() {
    setOpenMenu(null);
  }

  return (
    <div
      style={{ display: "flex", "align-items": "center", gap: "2px", height: "100%" }}
      onMouseLeave={closeMenus}
    >
      <MenuGroup name="File" openMenu={openMenu()} onToggle={toggleMenu}>
        <MenuItem icon={<FilePlus size={14} />} label="New Diagram" shortcut="Ctrl+N" action={() => { props.onNew(); closeMenus(); }} />
        <MenuItem icon={<FolderOpen size={14} />} label="Open" shortcut="Ctrl+O" action={() => { props.onOpen(); closeMenus(); }} />
        <MenuItem icon={<Save size={14} />} label="Save" shortcut="Ctrl+S" action={() => { props.onSave(); closeMenus(); }} />
        <MenuDivider />
        <MenuItem icon={<Upload size={14} />} label="Import SQL" action={() => { props.onImportSQL(); closeMenus(); }} />
        <MenuItem icon={<Download size={14} />} label="Export SQL" action={() => { props.onExportSQL(); closeMenus(); }} />
        <MenuItem icon={<Download size={14} />} label="Export JSON" action={() => { props.onExportJSON(); closeMenus(); }} />
      </MenuGroup>

      <MenuGroup name="Edit" openMenu={openMenu()} onToggle={toggleMenu}>
        <MenuItem icon={<Undo2 size={14} />} label="Undo" shortcut="Ctrl+Z" action={() => { props.onUndo(); closeMenus(); }} disabled={!props.canUndo} />
        <MenuItem icon={<Redo2 size={14} />} label="Redo" shortcut="Ctrl+Y" action={() => { props.onRedo(); closeMenus(); }} disabled={!props.canRedo} />
        <MenuDivider />
        <MenuItem icon={<Scissors size={14} />} label="Cut" shortcut="Ctrl+X" action={() => { props.onCut(); closeMenus(); }} />
        <MenuItem icon={<Copy size={14} />} label="Copy" shortcut="Ctrl+C" action={() => { props.onCopy(); closeMenus(); }} />
        <MenuItem icon={<ClipboardPaste size={14} />} label="Paste" shortcut="Ctrl+V" action={() => { props.onPaste(); closeMenus(); }} />
        <MenuItem icon={<Trash2 size={14} />} label="Delete" shortcut="Del" action={() => { props.onDelete(); closeMenus(); }} />
        <MenuDivider />
        <MenuItem icon={<Pencil size={14} />} label="Select All" shortcut="Ctrl+A" action={() => { props.onSelectAll(); closeMenus(); }} />
      </MenuGroup>

      <MenuGroup name="View" openMenu={openMenu()} onToggle={toggleMenu}>
        <MenuItem icon={<ZoomIn size={14} />} label="Zoom In" shortcut="Ctrl+=" action={() => { props.onZoomIn(); closeMenus(); }} />
        <MenuItem icon={<ZoomOut size={14} />} label="Zoom Out" shortcut="Ctrl+-" action={() => { props.onZoomOut(); closeMenus(); }} />
        <MenuItem icon={<Maximize size={14} />} label="Reset Zoom" shortcut="Ctrl+0" action={() => { props.onZoomReset(); closeMenus(); }} />
        <MenuDivider />
        <MenuItem icon={<Grid3x3 size={14} />} label="Toggle Grid" action={() => { props.onToggleGrid(); closeMenus(); }} />
      </MenuGroup>

      <MenuGroup name="MCP" openMenu={openMenu()} onToggle={toggleMenu}>
        <MenuItem icon={<Bot size={14} />} label="Start MCP Server" action={() => { props.onMCPStart(); closeMenus(); }} />
        <MenuItem icon={<Terminal size={14} />} label="Connection Status" action={() => { props.onMCPStatus(); closeMenus(); }} />
      </MenuGroup>

      <Divider />

      <ToolbarIconButton icon={<Settings size={14} />} label="Settings" onClick={props.onSettings} />
    </div>
  );
};

interface MenuGroupProps {
  name: string;
  openMenu: string | null;
  onToggle: (name: string) => void;
  children: any;
}

const MenuGroup: Component<MenuGroupProps> = (props) => {
  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => props.onToggle(props.name)}
        style={{
          display: "flex",
          "align-items": "center",
          gap: "2px",
          padding: "4px 8px",
          border: "none",
          background: props.openMenu === props.name ? "var(--color-border)" : "none",
          color: "var(--color-text)",
          cursor: "pointer",
          "border-radius": "var(--radius-sm)",
          "font-size": "12px",
        }}
      >
        {props.name}
        <ChevronDown size={12} />
      </button>
      <Show when={props.openMenu === props.name}>
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: "0",
            "margin-top": "4px",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            "border-radius": "var(--radius-md)",
            "box-shadow": "0 4px 12px rgba(0,0,0,0.1)",
            "min-width": "200px",
            "z-index": "100",
            padding: "4px",
          }}
        >
          {props.children}
        </div>
      </Show>
    </div>
  );
};

interface MenuItemProps {
  icon: any;
  label: string;
  action: () => void;
  shortcut?: string;
  disabled?: boolean;
}

const MenuItem: Component<MenuItemProps> = (props) => {
  return (
    <button
      onClick={props.action}
      disabled={props.disabled}
      style={{
        display: "flex",
        "align-items": "center",
        gap: "8px",
        width: "100%",
        padding: "6px 8px",
        border: "none",
        background: "none",
        color: props.disabled ? "var(--color-text-muted)" : "var(--color-text)",
        cursor: props.disabled ? "default" : "pointer",
        "border-radius": "var(--radius-sm)",
        "font-size": "12px",
        "text-align": "left",
        opacity: props.disabled ? "0.5" : "1",
      }}
    >
      {props.icon}
      <span style={{ flex: "1" }}>{props.label}</span>
      <Show when={props.shortcut}>
        <span style={{ color: "var(--color-text-muted)", "font-size": "11px" }}>{props.shortcut}</span>
      </Show>
    </button>
  );
};

const MenuDivider: Component = () => (
  <div style={{ height: "1px", background: "var(--color-border)", margin: "4px 0" }} />
);

const Divider: Component = () => (
  <div style={{ width: "1px", height: "20px", background: "var(--color-border)", margin: "0 4px" }} />
);

interface ToolbarIconButtonProps {
  icon: any;
  label: string;
  onClick: () => void;
}

const ToolbarIconButton: Component<ToolbarIconButtonProps> = (props) => {
  return (
    <button
      onClick={props.onClick}
      title={props.label}
      style={{
        display: "flex",
        "align-items": "center",
        padding: "6px",
        border: "none",
        background: "none",
        color: "var(--color-text)",
        cursor: "pointer",
        "border-radius": "var(--radius-sm)",
      }}
    >
      {props.icon}
    </button>
  );
};

export default Toolbar;
