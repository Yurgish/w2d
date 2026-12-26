import { homedir } from "node:os";
import {
  cardBackupsFolder,
  cardStylesPath,
  configPath,
  imageReaderFolder,
  installIdPath,
  leftWordsPath,
  logPath,
  noteBackupsFolder,
  piperFolder,
} from "#adapters/config-file/config-path.ts";
import type { Environment } from "./environment.types.ts";

export function readEnvironment({
  env,
  platform,
}: Pick<NodeJS.Process, "env" | "platform"> = process): Environment {
  return {
    env,
    platform,
    home: homedir(),
    configPath: configPath(env, platform),
    logPath: logPath(env, platform),
    leftWordsPath: leftWordsPath(env, platform),
    cardBackupsFolder: cardBackupsFolder(env, platform),
    noteBackupsFolder: noteBackupsFolder(env, platform),
    cardStylesPath: cardStylesPath(env, platform),
    installIdPath: installIdPath(env, platform),
    piperFolder: piperFolder(env, platform),
    imageReaderFolder: imageReaderFolder(env, platform),
  };
}
