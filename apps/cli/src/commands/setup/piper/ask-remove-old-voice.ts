import type { PiperDeps } from "./piper.types.ts";

/** Only a voice that no language uses any more; without a terminal it stays. */
export async function askRemoveOldVoice(
  old: string | undefined,
  used: readonly string[],
  deps: PiperDeps,
): Promise<void> {
  if (old === undefined || used.includes(old) || !deps.terminal.interactive) {
    return;
  }
  const remove = await deps.terminal.confirm(`Delete the voice ${old} that you used before?`, true);
  if (remove.ok) {
    await deps.removeVoice(old);
  }
}
