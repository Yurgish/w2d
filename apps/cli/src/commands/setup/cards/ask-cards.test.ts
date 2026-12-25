import { ok } from "@w2d/core";
import { PRESETS } from "@w2d/deck-anki-connect";
import { describe, expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { askCards } from "./ask-cards.ts";
import type { CardsDeps } from "./cards-setup.types.ts";

const current = { own: undefined, layout: PRESETS.full, labels: "learning" as const };

function setup(...answers: Parameters<typeof stubTerminal>) {
  const stub = stubTerminal(...answers);
  const showPreview = vi.fn<CardsDeps["showPreview"]>(async () => "preview.html");
  return { ...stub, showPreview, deps: { terminal: stub.terminal, showPreview } };
}

/** The answers about both sides of both cards and about a meaning. */
const lists = [["audio"], ["image", "notes"], [], ["audio"], ["exampleTranslation", "synonyms"]];
const custom = {
  forward: { front: ["word", "audio"], back: ["senses", "notes", "image"] },
  reverse: { front: ["translation"], back: ["word", "audio", "senses"] },
  senses: ["translation", "synonyms"],
};

describe("askCards", () => {
  it("shows the cards before the question and suggests the preset in use", async () => {
    const { deps, showPreview, terminal } = setup("learning");
    vi.mocked(terminal.select).mockImplementationOnce(async () => {
      expect(showPreview).toHaveBeenCalledOnce();
      return ok("minimal");
    });
    await askCards(current, deps);

    expect(vi.mocked(terminal.select).mock.calls[0]?.[2]).toBe("full");
  });

  it("writes the labels only when they are not the common ones", async () => {
    expect(await askCards(current, setup("minimal", "learning").deps)).toEqual(
      ok({ preset: "minimal" }),
    );
    expect(await askCards(current, setup("minimal", "native").deps)).toEqual(
      ok({ preset: "minimal", labels: "native" }),
    );
  });

  it("asks for the language of the explanations and keeps the rest of the preset", async () => {
    const { deps } = setup("full", "learning", "learning");
    const senses = PRESETS.full.senses.filter((id) => id !== "definitionNative");

    expect(await askCards(current, deps)).toEqual(ok({ preset: "full", senses }));
    expect(await askCards(current, setup("full", "both", "learning").deps)).toEqual(
      ok({ preset: "full" }),
    );
  });

  it("suggests the preset and the explanations in use", async () => {
    const { deps, terminal } = setup("full", "native", "learning");
    const senses = PRESETS.full.senses.filter((id) => id !== "definition");
    await askCards({ ...current, layout: { ...PRESETS.full, senses } }, deps);

    const suggested = vi.mocked(terminal.select).mock.calls.map(([, , value]) => value);
    expect(suggested).toEqual(["full", "native", "learning"]);
  });

  it("opens nothing when nobody can answer", async () => {
    const { deps, terminal, showPreview } = setup("minimal");
    const script = { ...deps, terminal: { ...terminal, interactive: false } };

    expect(await askCards(current, script)).toMatchObject({ error: { code: "no_terminal" } });
    expect(showPreview).not.toHaveBeenCalled();
  });

  it("takes the blocks of the user after showing them next to the presets", async () => {
    const { deps, questions, showPreview } = setup("custom", ...lists, "learning", "take");

    expect(await askCards(current, deps)).toEqual(ok(custom));
    expect(showPreview.mock.calls).toEqual([[], [custom]]);
    expect(questions[1]).toContain("Always there: the word");
  });

  it("starts from the last choice when the user wants to change something else", async () => {
    const { deps, terminal } = setup(
      "custom",
      ...lists,
      "learning",
      "change",
      "custom",
      ...lists.with(1, []),
      "learning",
      "take",
    );

    expect(await askCards(current, deps)).toEqual(
      ok({ ...custom, forward: { front: ["word", "audio"], back: ["senses"] } }),
    );
    expect(vi.mocked(terminal.selectMany).mock.calls[6]?.[2]).toEqual(["notes", "image"]);
  });

  it("changes nothing when the user does not take them", async () => {
    const { deps } = setup("custom", ...lists, "learning", "cancel");

    expect(await askCards(current, deps)).toMatchObject({ error: { code: "cancelled" } });
  });
});
