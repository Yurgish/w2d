import { describe, expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { askDeck } from "./ask-deck.ts";

describe("askDeck", () => {
  it("suggests a deck named after the language", async () => {
    const { terminal } = stubTerminal("new", "");
    const deck = askDeck(terminal, {
      learningLang: "en-GB",
      current: undefined,
      decks: ["Default"],
    });
    expect(await deck).toEqual({ ok: true, value: "w2d::English" });
  });

  it("offers the deck the notes already go to", async () => {
    const { terminal } = stubTerminal("existing", "English");
    const decks = ["Default", "English"];
    await askDeck(terminal, { learningLang: "en", current: "English", decks });

    expect(terminal.select).toHaveBeenCalledWith(expect.any(String), expect.any(Array), "existing");
    expect(terminal.select).toHaveBeenLastCalledWith(
      "Which deck?",
      decks.map((name) => ({ value: name, label: name })),
      "English",
    );
  });

  it("asks only for a name when Anki does not answer", async () => {
    const { terminal, questions } = stubTerminal("");
    const deck = await askDeck(terminal, { learningLang: "en", current: "Mine", decks: undefined });

    expect(questions).toHaveLength(1);
    expect(deck).toEqual({ ok: true, value: "Mine" });
  });

  it("takes the spaces off each part of the name", async () => {
    const { terminal } = stubTerminal(" Words :: English ");
    const deck = await askDeck(terminal, { learningLang: "en", current: undefined, decks: [] });
    expect(deck).toEqual({ ok: true, value: "Words::English" });
  });

  it("does not let a part of the name be empty", async () => {
    const { terminal } = stubTerminal("x");
    await askDeck(terminal, { learningLang: "en", current: undefined, decks: undefined });
    const validate = vi.mocked(terminal.ask).mock.calls[0]?.[1];

    expect(validate?.("Words::")).toBe("Write a name");
    expect(validate?.("Words::English")).toBeUndefined();
  });
});
