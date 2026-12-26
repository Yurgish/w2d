import { homedir } from "node:os";
import { dirname, join } from "node:path";

export function configPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  const folder =
    platform === "win32"
      ? env.APPDATA || join(homedir(), "AppData", "Roaming")
      : env.XDG_CONFIG_HOME || join(homedir(), ".config");
  return join(folder, "w2d", "config.json");
}

export function leftWordsPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "left.jsonl");
}

export function logPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "log.jsonl");
}

/** The user writes it by hand; it is added to the styles of all cards. */
export function cardStylesPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "cards.css");
}

/** How the cards looked before a change, for `w2d config cards --undo`. */
export function cardBackupsFolder(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "card-backups");
}

/** The old notes, from before `w2d migrate`. */
export function noteBackupsFolder(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "migrate-backups");
}

export function piperFolder(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(downloadsFolder(env, platform), "piper");
}

/** What the reader of pictures needs. */
export function imageReaderFolder(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(downloadsFolder(env, platform), "image-reader");
}

/** Lets Wikimedia tell one installation from another. */
export function installIdPath(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  return join(dirname(configPath(env, platform)), "install-id");
}

/** Big files: they stay on this computer and do not roam with the settings. */
function downloadsFolder(env: NodeJS.ProcessEnv, platform: NodeJS.Platform): string {
  if (platform === "win32") {
    return join(env.LOCALAPPDATA || join(homedir(), "AppData", "Local"), "w2d");
  }
  if (platform === "darwin") {
    return join(homedir(), "Library", "Application Support", "w2d");
  }
  return join(env.XDG_DATA_HOME || join(homedir(), ".local", "share"), "w2d");
}
