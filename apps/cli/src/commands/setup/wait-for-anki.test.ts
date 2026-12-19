import { describe, expect, it, vi } from "vitest";
import { Config } from "#adapters/config-file/config.schema.ts";
import { stubSecrets } from "#testing/stub-secrets.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import type { SetupDeps } from "./setup.types.ts";
import { waitForAnki } from "./wait-for-anki.ts";

const { anki } = Config.parse({ profile: { nativeLang: "uk", learningLang: "en" } });
const closed = { code: "anki_unavailable", url: anki.url, isLocal: true, detail: "" } as const;

function setup(...answers: (string | boolean)[]) {
  const stub = stubTerminal(...answers);
  const findAnkiProblem = vi.fn<SetupDeps["findAnkiProblem"]>(async () => undefined);
  const openPage = vi.fn<SetupDeps["openPage"]>();
  const deps: SetupDeps = {
    terminal: stub.terminal,
    secrets: stubSecrets().store,
    env: {},
    listModels: vi.fn(),
    findAnkiProblem,
    openPage,
  };
  return { ...stub, findAnkiProblem, openPage, deps };
}

describe("waitForAnki", () => {
  it("asks nothing when Anki answers", async () => {
    const { deps, questions } = setup();
    await waitForAnki(anki, deps);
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
    await waitForAnki(anki, deps);
    expect(findAnkiProblem).toHaveBeenCalledTimes(1);
  });
});
