import type { Config } from "#adapters/config-file/config.schema.ts";
import { ankiHelpPage } from "#present/errors/anki-help-page.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import type { SetupDeps } from "./setup.types.ts";

const AGAIN = "again";
const PAGE = "page";

/** Helps until Anki answers or the user skips it: the settings are already saved. */
export async function waitForAnki(
  anki: Config["anki"],
  { terminal, findAnkiProblem, openPage }: SetupDeps,
): Promise<void> {
  for (;;) {
    const problem = await terminal.withProgress("Looking for Anki", () => findAnkiProblem(anki));
    if (!problem) {
      terminal.info("Anki is ready");
      return;
    }
    terminal.warn(describeDiagnosis(problem));

    const page = ankiHelpPage(problem);
    const choices = [
      { value: AGAIN, label: "Check again" },
      { value: "skip", label: "Skip, I will do it later" },
    ];
    if (page) {
      choices.unshift({ value: PAGE, label: `Open ${page}` });
    }
    const choice = await terminal.select("What to do with Anki?", choices);
    if (!choice.ok || (choice.value !== AGAIN && choice.value !== PAGE)) {
      return;
    }
    if (choice.value === PAGE && page) {
      openPage(page);
      const done = await terminal.confirm("Check Anki again?");
      if (!done.ok) {
        return;
      }
    }
  }
}
