import type { Readable, Writable } from "node:stream";
import { styleText } from "node:util";
import { TextPrompt } from "@clack/core";
import { S_BAR, S_BAR_END, symbol } from "@clack/prompts";

interface HistoryPromptOptions {
  readonly message: string;
  /** Oldest first. */
  readonly history: readonly string[];
  readonly input?: Readable;
  readonly output?: Writable;
}

/** Looks like `text` from Clack, which has no history. Up and Down go through the old lines. */
export class HistoryPrompt extends TextPrompt {
  readonly #history: readonly string[];
  #position: number;
  #draft = "";

  constructor({ message, history, ...streams }: HistoryPromptOptions) {
    super({
      ...streams,
      render() {
        return renderText(message, this);
      },
    });
    this.#history = history;
    this.#position = history.length;
    this.on("cursor", (action) => {
      if (action === "up") {
        this.#move(-1);
      } else if (action === "down") {
        this.#move(1);
      }
    });
  }

  #move(step: -1 | 1): void {
    const next = this.#position + step;
    if (next < 0 || next > this.#history.length) {
      return;
    }
    if (this.#position === this.#history.length) {
      this.#draft = this.userInput;
    }
    this.#position = next;
    this.#replaceInput(this.#history[next] ?? this.#draft);
  }

  #replaceInput(line: string): void {
    // Clack clears only the text before the cursor, so the cursor goes to the end first.
    this.input.emit("keypress", undefined, { name: "end" });
    this._clearUserInput();
    this._setUserInput(line, true);
  }
}

function renderText(
  message: string,
  {
    state,
    value,
    userInputWithCursor,
  }: Pick<TextPrompt, "state" | "value" | "userInputWithCursor">,
): string {
  const title = `${styleText("gray", S_BAR)}\n${symbol(state)}  ${message}\n`;
  const answer = value ?? "";

  if (state === "submit") {
    return `${title}${styleText("gray", S_BAR)}  ${styleText("dim", answer)}`;
  }
  if (state === "cancel") {
    return `${title}${styleText("gray", S_BAR)}  ${styleText(["strikethrough", "dim"], answer)}`;
  }
  return `${title}${styleText("cyan", S_BAR)}  ${userInputWithCursor}\n${styleText("cyan", S_BAR_END)}\n`;
}
