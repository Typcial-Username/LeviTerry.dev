// Commands for the IDE terminal (src/components/layout/Terminal.tsx).
// Add a command here and it shows up in `help` and Tab completion.

export type LineKind = "output" | "error" | "muted";

export type TerminalApi = {
  print: (text: string, kind?: LineKind) => void;
  clear: () => void;
  close: () => void;
  /** Same-site path; handles the switch between the dev and aviation layouts. */
  navigate: (path: string) => void;
  openExternal: (url: string) => void;
  openContact: () => void;
  history: readonly string[];
};

export type Command = {
  name: string;
  synonyms?: string[];
  description: string;
  run: (args: string[], api: TerminalApi) => void | Promise<void>;
};

const go =
  (path: string) =>
  (_args: string[], api: TerminalApi): void => {
    api.print(`Opening ${path}`, "muted");
    api.navigate(path);
  };

const visit =
  (url: string) =>
  (_args: string[], api: TerminalApi): void => {
    api.print(`Opening ${url} in a new tab`, "muted");
    api.openExternal(url);
  };

export const COMMANDS: Command[] = [
  {
    name: "help",
    synonyms: ["?", "commands", "assistance"],
    description: "List commands",
    run: (_args, api) => {
      const width = Math.max(...COMMANDS.map((c) => c.name.length)) + 2;
      api.print(
        COMMANDS.map((c) => `  ${c.name.padEnd(width)}${c.description}`).join(
          "\n"
        )
      );
      api.print("Use ↑/↓ for history and Tab to complete.", "muted");
    },
  },
  {
    name: "home",
    synonyms: ["index", "main", "home page", "index.html"],
    description: "Go to the home page",
    run: go("/"),
  },
  {
    name: "about",
    synonyms: ["about me", "who are you", "about page", "about.json", "about"],
    description: "Go to the about page",
    run: go("/about"),
  },
  {
    name: "sip",
    synonyms: ["sip.html", "alarm clock"],
    description: "Open the SIP project page",
    run: go("/uat/sip"),
  },
  {
    name: "fly",
    synonyms: ["aviation", "pilot", "services", "fly.html"],
    description: "Flight instruction and pilot services",
    run: go("/fly"),
  },
  {
    name: "logbook",
    synonyms: ["log", "training log", "training-log.md"],
    description: "Open the flight training log",
    run: go("/fly/log"),
  },
  {
    name: "book",
    synonyms: ["booking", "quote", "book.html"],
    description: "Book a lesson or request a quote",
    run: go("/fly/book"),
  },
  {
    name: "hours",
    synonyms: ["flight time", "totals"],
    description: "Print logbook totals",
    run: async (_args, api) => {
      try {
        const res = await fetch("/api/pilot");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const pilot = (await res.json()) as {
          hours: null | {
            asOf: string;
            total: number;
            pic: number;
            dualReceived: number;
            landings: number;
          };
        };
        if (!pilot.hours) {
          api.print("Logbook sync isn't connected yet.", "muted");
          return;
        }
        const h = pilot.hours;
        api.print(
          [
            `  TOTAL       ${h.total.toFixed(1)}`,
            `  PIC         ${h.pic.toFixed(1)}`,
            `  DUAL RCVD   ${h.dualReceived.toFixed(1)}`,
            `  LANDINGS    ${h.landings}`,
          ].join("\n")
        );
        api.print(`Synced ${h.asOf}. Run "logbook" for every lesson.`, "muted");
      } catch {
        api.print("Couldn't load logbook totals.", "error");
      }
    },
  },
  {
    name: "contact",
    synonyms: ["contact me", "email", "message"],
    description: "Open the contact form",
    run: (_args, api) => {
      api.openContact();
    },
  },
  {
    name: "github",
    synonyms: ["git", "git hub", "source", "source code"],
    description: "Open GitHub",
    run: visit("https://github.com/Typcial-Username"),
  },
  {
    name: "linkedin",
    synonyms: ["linked in", "professional", "network"],
    description: "Open LinkedIn",
    run: visit("https://linkedin.com/in/levi-terry-dev/"),
  },
  {
    name: "stackoverflow",
    synonyms: ["stack overflow", "stack", "overflow"],
    description: "Open Stack Overflow",
    run: visit("https://stackoverflow.com/users/15316502/typical-username"),
  },
  {
    name: "echo",
    description: "Print text",
    run: (args, api) => api.print(args.join(" ")),
  },
  {
    name: "history",
    description: "Show commands you've run",
    run: (_args, api) => {
      api.print(
        api.history.length ?
          api.history
            .map((cmd, i) => `${String(i + 1).padStart(4)}  ${cmd}`)
            .join("\n")
        : "No history yet.",
        api.history.length ? "output" : "muted"
      );
    },
  },
  {
    name: "clear",
    synonyms: ["cls"],
    description: "Clear the terminal (Ctrl+L)",
    run: (_args, api) => api.clear(),
  },
  {
    name: "exit",
    synonyms: ["close", "quit"],
    description: "Close the terminal (Ctrl+`)",
    run: (_args, api) => api.close(),
  },
];

/** Resolves a typed line to a command and its arguments. */
export function resolveCommand(
  line: string
): { command: Command; args: string[] } | null {
  const normalized = line
    .trim()
    .toLowerCase()
    .replace(/[?!.,]+$/, "");
  if (!normalized) return null;

  // Whole-line match first, so multi-word synonyms like "who are you" work.
  const whole = COMMANDS.find(
    (c) => c.name === normalized || c.synonyms?.includes(normalized)
  );
  if (whole) return { command: whole, args: [] };

  const [head, ...rest] = line.trim().split(/\s+/);
  const name = head.toLowerCase();
  const command = COMMANDS.find(
    (c) => c.name === name || c.synonyms?.includes(name)
  );
  return command ? { command, args: rest } : null;
}

/** Command names starting with the prefix, for Tab completion. */
export function completions(prefix: string): string[] {
  const p = prefix.trim().toLowerCase();
  return p ? COMMANDS.map((c) => c.name).filter((n) => n.startsWith(p)) : [];
}
