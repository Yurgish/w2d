import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Terminal, TerminalError } from "./terminal.types.ts";

const time = new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeStyle: "medium" });

/** `backups` go from the newest one, which a script gets without a question. */
export async function askBackup<T extends { readonly at: string }>(
  message: string,
  backups: readonly T[],
  terminal: Terminal,
  describe: (backup: T) => string = () => "",
): Promise<Result<T, TerminalError>> {
  const [newest] = backups;
  if (newest && (backups.length === 1 || !terminal.interactive)) {
    return ok(newest);
  }
  const chosen = await terminal.select(
    message,
    backups.map((backup) => ({
      value: backup.at,
      label: `${time.format(new Date(backup.at))}${describe(backup)}`,
    })),
  );
  if (!chosen.ok) {
    return chosen;
  }
  const backup = backups.find(({ at }) => at === chosen.value);
  return backup ? ok(backup) : err({ code: "cancelled" });
}
