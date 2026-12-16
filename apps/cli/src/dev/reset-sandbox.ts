import { rm } from "node:fs/promises";
import { configPath, historyPath, logPath } from "../config/config-path.ts";
import { loadConfig } from "../config/load-config.ts";
import { deleteTestDeck } from "./delete-test-deck.ts";
import type { SandboxPart } from "./sandbox-part.schema.ts";

const PATHS = { config: configPath, history: historyPath, log: logPath };

/** Goes on after a failure, e.g. when Anki is closed. Returns a line about each part. */
export async function resetSandbox(
  parts: readonly SandboxPart[],
  env: NodeJS.ProcessEnv,
  platform: NodeJS.Platform,
  fetch = globalThis.fetch,
): Promise<{ readonly lines: readonly string[]; readonly ok: boolean }> {
  // Before the file is deleted: it may have another address of AnkiConnect.
  const config = await loadConfig(configPath(env, platform));
  const url = config.ok ? config.value?.anki.url : undefined;

  const lines: string[] = [];
  let ok = true;
  for (const part of parts) {
    try {
      if (part === "deck") {
        await deleteTestDeck(url, env.W2D_ANKI_API_KEY, fetch);
      } else {
        await rm(PATHS[part](env, platform), { force: true });
      }
      lines.push(`${part}: deleted`);
    } catch (error) {
      ok = false;
      lines.push(`${part}: failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return { lines, ok };
}
