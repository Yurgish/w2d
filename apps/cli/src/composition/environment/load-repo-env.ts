import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ENV_FILE = fileURLToPath(new URL("../../../../../.env", import.meta.url));

/** For development: keys in `.env` win over the keychain. Variables that are already set win. */
export function loadRepoEnv(): void {
  if (existsSync(ENV_FILE)) {
    process.loadEnvFile(ENV_FILE);
  }
}
