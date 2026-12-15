import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ENV_FILE = fileURLToPath(new URL("../../../../.env", import.meta.url));

/** For development, until keys live in the OS keychain. Variables that are already set win. */
export function loadRepoEnv(): void {
  if (existsSync(ENV_FILE)) {
    process.loadEnvFile(ENV_FILE);
  }
}
