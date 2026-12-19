import type { AnkiSystem } from "./anki-system.types.ts";

/** Where Anki may keep its data. It creates the folder on the first start. */
export function ankiDataFolders({ platform, home, env }: AnkiSystem): readonly string[] {
  if (env.ANKI_BASE) {
    return [env.ANKI_BASE];
  }
  if (platform === "win32") {
    return [`${env.APPDATA || `${home}/AppData/Roaming`}/Anki2`];
  }
  if (platform === "darwin") {
    return [`${home}/Library/Application Support/Anki2`];
  }
  return [
    `${env.XDG_DATA_HOME || `${home}/.local/share`}/Anki2`,
    `${home}/.var/app/net.ankiweb.Anki/data/Anki2`, // Flatpak
  ];
}
