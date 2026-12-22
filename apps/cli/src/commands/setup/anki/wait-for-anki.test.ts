import { describe, expect, it, vi } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import type { AnkiSetupDeps } from "./anki-setup.types.ts";
import { waitForAnki } from "./wait-for-anki.ts";

const { anki } = Config.parse({ profile: { nativeLang: "uk", learningLang: "en" } });
const closed = { code: "anki_unavailable", url: anki.url, isLocal: true, detail: "" } as const;

function setup(...answers: (string | boolean)[]) {
  const stub = stubTerminal(...answers);
  const findAnkiProblem = vi.fn<AnkiSetupDeps["findAnkiProblem"]>(async () => undefined);
  const openPage = vi.fn<AnkiSetupDeps["openPage"]>();
  const deps: AnkiSetupDeps = {
    terminal: stub.terminal,
    findAnkiProblem,
    listDecks: vi.fn(),
    openPage,
  };
  return { ...stub, findAnkiProblem, openPage, deps };
}

describe("waitForAnki", () => {
  it("asks nothing when Anki answers", async () => {
    const { deps, questions } = setup();
    expect(await waitForAnki(anki, deps)).toBe(true);
    expect(questions).toEqual([]);
  });

  it("opens the page and checks again until Anki answers", async () => {
    const { deps, findAnkiProblem, openPage, warnings, notes } = setup("page", true, "again");
    findAnkiProblem
      .mockResolvedValueOnce({ code: "anki_not_installed", detail: "" })
      .mockResolvedValueOnce(closed);
    await waitForAnki(anki, deps);

    expect(openPage).toHaveBeenCalledWith("https://apps.ankiweb.net");
    expect(warnings).toEqual([
      expect.stringContaining("not installed"),
      expect.stringContaining("open it"),
    ]);
    expect(notes).toEqual(["Anki is ready"]);
  });

  it("stops when the user skips it", async () => {
    const { deps, findAnkiProblem } = setup("skip");
    findAnkiProblem.mockResolvedValue(closed);
    expect(await waitForAnki(anki, deps)).toBe(false);
    expect(findAnkiProblem).toHaveBeenCalledTimes(1);
  });
});
