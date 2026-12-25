import { homedir } from "node:os";
import {
  cardStylesPath,
  configPath,
  installIdPath,
  leftWordsPath,
  logPath,
  piperFolder,
} from "#adapters/config-file/config-path.ts";
import type { Environment } from "./environment.types.ts";

export function readEnvironment(): Environment {
  const { env, platform } = process;
  return {
    env,
    platform,
    home: homedir(),
    configPath: configPath(env, platform),
    logPath: logPath(env, platform),
    leftWordsPath: leftWordsPath(env, platform),
    cardStylesPath: cardStylesPath(env, platform),
    installIdPath: installIdPath(env, platform),
    piperFolder: piperFolder(env, platform),
  };
}
