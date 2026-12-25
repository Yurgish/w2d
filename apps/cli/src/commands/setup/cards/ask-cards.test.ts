import { ok } from "@w2d/core";
import { PRESETS } from "@w2d/deck-anki-connect";
import { describe, expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { askCards } from "./ask-cards.ts";

const current = { own: { labels: "native" as const }, layout: PRESETS.full };

function setup(...answers: Parameters<typeof stubTerminal>) {
  const stub = stubTerminal(...answers);
  const showPreview = vi.fn(async () => "preview.html");
  return { ...stub, showPreview, deps: { terminal: stub.terminal, showPreview } };
}

describe("askCards", () => {
  it("shows the cards before the question and suggests the preset in use", async () => {
    const { deps, showPreview, terminal } = setup("minimal");
    vi.mocked(terminal.select).mockImplementationOnce(async () => {
      expect(showPreview).toHaveBeenCalledOnce();
      return ok("minimal");
    });

    expect(await askCards(current, deps)).toEqual(ok({ preset: "minimal", labels: "native" }));
    expect(vi.mocked(terminal.select).mock.calls[0]?.[2]).toBe("full");
  });

  it("opens nothing when nobody can answer", async () => {
    const { deps, terminal, showPreview } = setup("minimal");
    const script = { ...deps, terminal: { ...terminal, interactive: false } };

    expect(await askCards(current, script)).toMatchObject({ error: { code: "no_terminal" } });
    expect(showPreview).not.toHaveBeenCalled();
  });
});
