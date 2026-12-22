import type { Result } from "@w2d/core";
import { ok, primaryLanguage } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { languageName } from "#shared/language-name.ts";

const NEW = "new";
const EXISTING = "existing";

interface DeckQuestion {
  readonly learningLang: string;
  readonly current: string | undefined;
  /** `undefined` if Anki does not answer: then the name is typed. */
  readonly decks: readonly string[] | undefined;
}

export async function askDeck(
  terminal: Terminal,
  { learningLang, current, decks }: DeckQuestion,
): Promise<Result<string, CliError>> {
  const ofLanguage = defaultDeckName(learningLang);
  if (!decks?.length) {
    return askNewDeck(terminal, current ?? ofLanguage);
  }

  const hasCurrent = current !== undefined && decks.includes(current);
  const kind = await terminal.select(
    "Where should the notes go?",
    [
      { value: NEW, label: "A new deck" },
      { value: EXISTING, label: "A deck you already have" },
    ],
    hasCurrent ? EXISTING : NEW,
  );
  if (!kind.ok) {
    return kind;
  }
  if (kind.value === NEW) {
    return askNewDeck(terminal, ofLanguage);
  }
  return terminal.select(
    "Which deck?",
    decks.map((name) => ({ value: name, label: name })),
    hasCurrent ? current : undefined,
  );
}

function defaultDeckName(learningLang: string): string {
  const code = primaryLanguage(learningLang);
  return `w2d::${languageName(code) ?? code}`;
}

async function askNewDeck(
  terminal: Terminal,
  suggested: string,
): Promise<Result<string, CliError>> {
  const name = await terminal.ask(
    "Name of the deck (:: puts it inside another one)",
    (value) => (deckParts(value).includes("") ? "Write a name" : undefined),
    suggested,
  );
  return name.ok ? ok(deckParts(name.value).join("::")) : name;
}

function deckParts(name: string): string[] {
  return name.split("::").map((part) => part.trim());
}
