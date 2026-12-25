import { ok } from "@w2d/core";
import { PRESETS } from "@w2d/deck-anki-connect";
import { describe, expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { askCards } from "./ask-cards.ts";
import type { CardsDeps } from "./cards-setup.types.ts";

const current = { layout: PRESETS.advanced, labels: "learning" as const };

function setup(...answers: Parameters<typeof stubTerminal>) {
  const stub = stubTerminal(...answers);
  const showPreview = vi.fn<CardsDeps["showPreview"]>(async () => "preview.html");
  return { ...stub, showPreview, deps: { terminal: stub.terminal, showPreview } };
}

/** The answers about both sides of both cards, a meaning, what to hide, and the labels. */
const answers = [
  ["audio"],
  ["image", "notes"],
  [],
  ["audio"],
  ["exampleTranslation", "synonyms", "definitionNative"],
  ["definitionNative"],
  "native",
];
const custom = {
  forward: { front: ["word", "audio"], back: ["senses", "notes", "image"] },
  reverse: { front: ["translation"], back: ["word", "audio", "senses"] },
  senses: ["translation", "definitionNative", "synonyms"],
  folded: ["definitionNative"],
  labels: "native",
};

describe("askCards", () => {
  it("takes a preset after one question, without opening the browser", async () => {
    const { deps, questions, showPreview, terminal } = setup("minimal");

    expect(await askCards(current, deps)).toEqual(ok({ preset: "minimal" }));
    expect(questions).toHaveLength(1);
    expect(showPreview).not.toHaveBeenCalled();
    expect(vi.mocked(terminal.select).mock.calls[0]?.[2]).toBe("advanced");
  });

  it("opens the page when the user asks for it, and asks again", async () => {
    const { deps, notes, showPreview } = setup("show", "beginner");

    expect(await askCards(current, deps)).toEqual(ok({ preset: "beginner" }));
    expect(showPreview.mock.calls).toEqual([[undefined]]);
    expect(notes[0]).toContain("preview.html");
  });

  it("takes the blocks of the user, who can see them next to the presets", async () => {
    const { deps, questions, showPreview } = setup("custom", ...answers, "show", "take");

    expect(await askCards(current, deps)).toEqual(ok(custom));
    expect(showPreview.mock.calls).toEqual([[custom]]);
    expect(questions[1]).toContain("Always there: the word");
  });

  it("offers to hide only what the meanings have", async () => {
    const { deps, terminal } = setup("custom", ...answers.with(4, []).with(5, []), "take");
    await askCards(current, deps);

    const [, choices, suggested] = vi.mocked(terminal.selectMany).mock.calls[5] ?? [];
    expect(choices?.map(({ value }) => value)).toEqual(["translation"]);
    expect(suggested).toEqual(["translation"]);
  });

  it("starts from the last choice when the user wants to change something else", async () => {
    const again = answers.with(1, []);
    const { deps, terminal } = setup("custom", ...answers, "change", "custom", ...again, "take");

    expect(await askCards(current, deps)).toEqual(
      ok({ ...custom, forward: { front: ["word", "audio"], back: ["senses"] } }),
    );
    expect(vi.mocked(terminal.selectMany).mock.calls[7]?.[2]).toEqual(["notes", "image"]);
  });

  it("changes nothing when the user does not take them", async () => {
    const { deps } = setup("custom", ...answers, "cancel");

    expect(await askCards(current, deps)).toMatchObject({ error: { code: "cancelled" } });
  });
});
