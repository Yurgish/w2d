import { describe, expect, it, vi } from "vitest";
import { Config } from "../config/config.schema.ts";
import { stubSecrets } from "../secret/stub-secrets.ts";
import { stubTerminal } from "../terminal/stub-terminal.ts";
import type { SetupDeps } from "./setup.types.ts";
import { waitForAnki } from "./wait-for-anki.ts";

const { anki } = Config.parse({ profile: { nativeLang: "uk", learningLang: "en" } });
const page = "https://example.com";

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
      .mockResolvedValueOnce({ message: "No add-on", page })
      .mockResolvedValueOnce({ message: "Closed" });
    await waitForAnki(anki, deps);

    expect(openPage).toHaveBeenCalledWith(page);
    expect(warnings).toEqual(["No add-on", "Closed"]);
    expect(notes).toEqual(["Anki is ready"]);
  });

  it("stops when the user skips it", async () => {
    const { deps, findAnkiProblem } = setup("skip");
    findAnkiProblem.mockResolvedValue({ message: "Closed" });
    await waitForAnki(anki, deps);
    expect(findAnkiProblem).toHaveBeenCalledTimes(1);
  });
});
