import { homedir } from "node:os";
import { dirname, join } from "node:path";

export function configPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  const folder =
    platform === "win32"
      ? env.APPDATA || join(homedir(), "AppData", "Roaming")
      : env.XDG_CONFIG_HOME || join(homedir(), ".config");
  return join(folder, "w2d", "config.json");
}

export function historyPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "history");
}

export function logPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "log.jsonl");
}
