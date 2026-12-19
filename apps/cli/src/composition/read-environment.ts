import { homedir } from "node:os";
import { configPath, logPath } from "#config/config-path.ts";
import type { Environment } from "./environment.types.ts";

export function readEnvironment(): Environment {
  const { env, platform } = process;
  return {
    env,
    platform,
    home: homedir(),
    configPath: configPath(env, platform),
    logPath: logPath(env, platform),
  };
}
