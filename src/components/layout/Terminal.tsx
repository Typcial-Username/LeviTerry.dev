"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Trash2, X } from "lucide-react";
import styles from "../../styles/Terminal.module.css";
import { OPEN_CONTACT_EVENT, ResizeHandle, TERMINAL_SIZE, useWorkbench } from "./Workbench";
import {
  completions,
  resolveCommand,
  type LineKind,
  type TerminalApi,
} from "../../lib/terminal/commands";

type NewLine =
  | { kind: "command"; prompt: string; text: string }
  | { kind: LineKind; text: string };
type Line = NewLine & { id: number };

const HISTORY_LIMIT = 50;
const KIND_CLASS: Record<LineKind, string> = {
  output: styles.lineOutput,
  error: styles.lineError,
  muted: styles.lineMuted,
};
const WELCOME = 'Type "help" to see what you can do here.';

/** VS Code-style bottom panel. Toggle with Ctrl+` or Ctrl+J, or from the Terminal menu. */
export function Terminal() {
  const {
    terminalOpen,
    setTerminalOpen,
    terminalHeight,
    setTerminalHeight,
    terminalMaxHeight,
    terminalClears,
  } = useWorkbench();
  const router = useRouter();
  const pathname = usePathname();

  const [host, setHost] = useState("localhost");
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: "muted", text: WELCOME }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  const prompt = `visitor@${host}:~${pathname === "/" ? "" : pathname}$`;

  useEffect(() => setHost(window.location.host), []);

  const push = useCallback((line: NewLine) => {
    setLines((prev) => [...prev, { ...line, id: nextId.current++ }]);
  }, []);
  const clear = useCallback(() => setLines([]), []);

  // Clear requests from the Terminal menu.
  useEffect(() => {
    if (terminalClears > 0) clear();
  }, [terminalClears, clear]);

  // Focus the prompt when the panel opens.
  useEffect(() => {
    if (!terminalOpen) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [terminalOpen]);

  // Keep the newest output in view.
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, terminalOpen]);

  async function run(raw: string) {
    const text = raw.trim();
    push({ kind: "command", prompt, text: raw });
    if (!text) return;

    const nextHistory = [...history.filter((h) => h !== text), text].slice(-HISTORY_LIMIT);
    setHistory(nextHistory);

    const resolved = resolveCommand(text);
    if (!resolved) {
      push({ kind: "error", text: `${text.split(/\s+/)[0]}: command not found. Type "help" for a list.` });
      return;
    }

    const api: TerminalApi = {
      print: (out, kind = "output") => push({ kind, text: out }),
      clear,
      close: () => setTerminalOpen(false),
      navigate: (path) => {
        // /fly lives under a different root layout, which needs a full load.
        if (path === "/fly" || path.startsWith("/fly/")) window.location.assign(path);
        else router.push(path);
      },
      openExternal: (url) => window.open(url, "_blank", "noopener,noreferrer"),
      openContact: () => window.dispatchEvent(new Event(OPEN_CONTACT_EVENT)),
      history: nextHistory,
    };

    setBusy(true);
    try {
      await resolved.command.run(resolved.args, api);
    } catch (err) {
      push({ kind: "error", text: err instanceof Error ? err.message : "Command failed." });
    } finally {
      setBusy(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = input;
      setInput("");
      setHistoryIndex(null);
      void run(value);
    } else if (e.key === "ArrowUp") {
      if (!history.length) return;
      e.preventDefault();
      const i = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(i);
      setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      if (historyIndex === null) return;
      e.preventDefault();
      const i = historyIndex + 1;
      if (i >= history.length) {
        setHistoryIndex(null);
        setInput("");
      } else {
        setHistoryIndex(i);
        setInput(history[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const matches = completions(input);
      if (matches.length === 1) setInput(`${matches[0]} `);
      else if (matches.length > 1) {
        push({ kind: "command", prompt, text: input });
        push({ kind: "output", text: matches.join("   ") });
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      clear();
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && !window.getSelection()?.toString()) {
      e.preventDefault();
      push({ kind: "command", prompt, text: `${input}^C` });
      setInput("");
      setHistoryIndex(null);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setTerminalOpen(false);
    }
  }

  return (
    <section
      id="terminal"
      className={`terminal-panel ${styles.panel}`}
      aria-label="Terminal"
      hidden={!terminalOpen}
    >
      <ResizeHandle
        orientation="horizontal"
        value={terminalHeight}
        min={TERMINAL_SIZE.min}
        max={terminalMaxHeight}
        defaultValue={TERMINAL_SIZE.default}
        onResize={setTerminalHeight}
        label="Resize terminal"
        controls="terminal"
        className={styles.handle}
      />

      <div className={styles.topBar}>
        <span className={styles.tab}>Terminal</span>
        <div className={styles.actions}>
          <button type="button" onClick={clear} title="Clear (Ctrl+L)" aria-label="Clear terminal">
            <Trash2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => setTerminalOpen(false)}
            title="Close (Ctrl+`)"
            aria-label="Close terminal"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Clicking anywhere in the output focuses the prompt, unless text is being selected. */}
      <div
        ref={outputRef}
        className={styles.output}
        onMouseUp={() => {
          if (!window.getSelection()?.toString()) inputRef.current?.focus();
        }}
      >
        <div role="log" aria-live="polite" aria-relevant="additions">
          {lines.map((line) =>
            line.kind === "command" ? (
              <p key={line.id} className={styles.line}>
                <span className={styles.prompt}>{line.prompt}</span> {line.text}
              </p>
            ) : (
              <p key={line.id} className={`${styles.line} ${KIND_CLASS[line.kind]}`}>
                {line.text}
              </p>
            ),
          )}
        </div>

        <div className={styles.inputRow}>
          <label htmlFor="terminal-input" className={styles.prompt}>
            {prompt}
          </label>
          <input
            ref={inputRef}
            id="terminal-input"
            className={styles.input}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHistoryIndex(null);
            }}
            onKeyDown={onKeyDown}
            disabled={busy}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-describedby="terminal-hint"
          />
          <span id="terminal-hint" className="sr-only">
            Type help for commands. Up and down arrows recall history, Tab completes.
          </span>
        </div>
      </div>
    </section>
  );
}
