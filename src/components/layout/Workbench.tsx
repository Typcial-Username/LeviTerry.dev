"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

// Shared state for the IDE chrome: whether the explorer and terminal are
// open, and how big they are. The grid in globals.css reads it from the
// data attributes and CSS variables on .app-layout, so no component has to
// poke at another component's DOM.

export const EXPLORER_SIZE = { min: 160, max: 480, default: 240 };
export const TERMINAL_SIZE = { min: 120, default: 240 };

/** Fired on window to open the contact dialog (owned by Sidebar). */
export const OPEN_CONTACT_EVENT = "workbench:open-contact";

const STORAGE_KEY = "workbench:v1";

type WorkbenchState = {
  explorerOpen: boolean;
  setExplorerOpen: (open: boolean) => void;
  toggleExplorer: () => void;
  explorerWidth: number;
  setExplorerWidth: (px: number) => void;

  terminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  toggleTerminal: () => void;
  terminalHeight: number;
  setTerminalHeight: (px: number) => void;
  terminalMaxHeight: number;
  /** Increments each time something asks the terminal to clear. */
  terminalClears: number;
  clearTerminal: () => void;
};

const WorkbenchContext = createContext<WorkbenchState | null>(null);

export function useWorkbench(): WorkbenchState {
  const ctx = useContext(WorkbenchContext);
  if (!ctx) throw new Error("useWorkbench must be used inside <Workbench>");
  return ctx;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const maxTerminalHeight = () => Math.max(TERMINAL_SIZE.min, Math.round(window.innerHeight * 0.7));

export function Workbench({ children }: { children: ReactNode }) {
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [explorerWidth, setExplorerWidthRaw] = useState(EXPLORER_SIZE.default);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalHeight, setTerminalHeightRaw] = useState(TERMINAL_SIZE.default);
  const [terminalMaxHeight, setTerminalMaxHeight] = useState(600);
  const [terminalClears, setTerminalClears] = useState(0);
  const [restored, setRestored] = useState(false);
  const [animate, setAnimate] = useState(false);

  const setExplorerWidth = useCallback(
    (px: number) => setExplorerWidthRaw(clamp(Math.round(px), EXPLORER_SIZE.min, EXPLORER_SIZE.max)),
    [],
  );
  const setTerminalHeight = useCallback(
    (px: number) => setTerminalHeightRaw(clamp(Math.round(px), TERMINAL_SIZE.min, maxTerminalHeight())),
    [],
  );
  const toggleExplorer = useCallback(() => setExplorerOpen((open) => !open), []);
  const toggleTerminal = useCallback(() => setTerminalOpen((open) => !open), []);
  const clearTerminal = useCallback(() => setTerminalClears((n) => n + 1), []);

  // Restore the saved layout once. With nothing saved, small screens start
  // with the explorer closed so the page gets the room.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved && typeof saved === "object") {
        if (typeof saved.explorerOpen === "boolean") setExplorerOpen(saved.explorerOpen);
        if (typeof saved.explorerWidth === "number") setExplorerWidth(saved.explorerWidth);
        if (typeof saved.terminalHeight === "number") setTerminalHeight(saved.terminalHeight);
      } else if (window.matchMedia("(max-width: 768px)").matches) {
        setExplorerOpen(false);
      }
    } catch {
      // Ignore unreadable storage; defaults are fine.
    }
    setRestored(true);
    // Turn transitions on only after the restored layout has painted,
    // so the page doesn't animate on load.
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    return () => cancelAnimationFrame(frame);
  }, [setExplorerWidth, setTerminalHeight]);

  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ explorerOpen, explorerWidth, terminalHeight }),
      );
    } catch {
      // Storage full or blocked: the layout just won't persist.
    }
  }, [restored, explorerOpen, explorerWidth, terminalHeight]);

  // Track the viewport so the terminal can't be dragged taller than 70% of it.
  useEffect(() => {
    const update = () => setTerminalMaxHeight(maxTerminalHeight());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // VS Code shortcuts: Ctrl+B explorer, Ctrl+` or Ctrl+J terminal.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      const key = e.key.toLowerCase();
      if (key === "b") {
        e.preventDefault();
        toggleExplorer();
      } else if (key === "`" || key === "j") {
        e.preventDefault();
        toggleTerminal();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggleExplorer, toggleTerminal]);

  const value = useMemo<WorkbenchState>(
    () => ({
      explorerOpen,
      setExplorerOpen,
      toggleExplorer,
      explorerWidth,
      setExplorerWidth,
      terminalOpen,
      setTerminalOpen,
      toggleTerminal,
      terminalHeight,
      setTerminalHeight,
      terminalMaxHeight,
      terminalClears,
      clearTerminal,
    }),
    [
      explorerOpen,
      toggleExplorer,
      explorerWidth,
      setExplorerWidth,
      terminalOpen,
      toggleTerminal,
      terminalHeight,
      setTerminalHeight,
      terminalMaxHeight,
      terminalClears,
      clearTerminal,
    ],
  );

  const style = {
    "--explorer-width": `${explorerWidth}px`,
    "--terminal-height": `${terminalHeight}px`,
  } as CSSProperties;

  return (
    <WorkbenchContext.Provider value={value}>
      <div
        className="app-layout"
        data-explorer={explorerOpen ? "open" : "collapsed"}
        data-terminal={terminalOpen ? "open" : "closed"}
        data-animate={animate ? "" : undefined}
        style={style}
      >
        {children}
      </div>
    </WorkbenchContext.Provider>
  );
}

/**
 * Draggable, keyboard-operable splitter. "vertical" sits between left and
 * right panes and drags on x; "horizontal" sits above a bottom pane and drags
 * on y (dragging up grows it).
 */
export function ResizeHandle({
  orientation,
  value,
  min,
  max,
  defaultValue,
  onResize,
  label,
  controls,
  className = "",
}: {
  orientation: "vertical" | "horizontal";
  value: number;
  min: number;
  max: number;
  defaultValue: number;
  onResize: (px: number) => void;
  label: string;
  controls: string;
  className?: string;
}) {
  const drag = useRef<{ start: number; value: number } | null>(null);
  const vertical = orientation === "vertical";
  // Moving right grows a left pane; moving up grows a bottom pane.
  const direction = vertical ? 1 : -1;
  const axis = (e: ReactPointerEvent) => (vertical ? e.clientX : e.clientY);

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { start: axis(e), value };
    document.body.dataset.resizing = orientation;
  }

  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    onResize(drag.current.value + (axis(e) - drag.current.start) * direction);
  }

  function endDrag() {
    drag.current = null;
    delete document.body.dataset.resizing;
  }

  function onKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 64 : 16;
    const grow = vertical ? "ArrowRight" : "ArrowUp";
    const shrink = vertical ? "ArrowLeft" : "ArrowDown";
    let next: number | null = null;
    if (e.key === grow) next = value + step;
    else if (e.key === shrink) next = value - step;
    else if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    else if (e.key === "Enter") next = defaultValue;
    if (next === null) return;
    e.preventDefault();
    onResize(next);
  }

  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      aria-label={label}
      aria-controls={controls}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      title="Drag to resize. Double-click to reset."
      className={`resize-handle resize-handle--${orientation} ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onDoubleClick={() => onResize(defaultValue)}
      onKeyDown={onKeyDown}
    />
  );
}
