import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CardBackup } from "#adapters/card-backups/card-backup.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";

const time = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "medium" });

/** `backups` go from the newest one, which a script gets without a question. */
export async function askBackup(
  backups: readonly CardBackup[],
  terminal: Terminal,
): Promise<Result<CardBackup, CliError>> {
  const [newest] = backups;
  if (newest && (backups.length === 1 || !terminal.interactive)) {
    return ok(newest);
  }
  const chosen = await terminal.select(
    "Bring back the cards as they were before which change?",
    backups.map(({ at }) => ({ value: at, label: time.format(new Date(at)) })),
  );
  if (!chosen.ok) {
    return chosen;
  }
  const backup = backups.find(({ at }) => at === chosen.value);
  return backup ? ok(backup) : err({ code: "cancelled" });
}
