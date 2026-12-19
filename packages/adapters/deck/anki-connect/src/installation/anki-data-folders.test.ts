import { expect, it } from "vitest";
import { ankiDataFolders } from "./anki-data-folders.ts";

it.each([
  ["win32", { APPDATA: "C:/Roaming" }, ["C:/Roaming/Anki2"]],
  ["win32", {}, ["/me/AppData/Roaming/Anki2"]],
  ["darwin", {}, ["/me/Library/Application Support/Anki2"]],
  ["linux", {}, ["/me/.local/share/Anki2", "/me/.var/app/net.ankiweb.Anki/data/Anki2"]],
  ["linux", { ANKI_BASE: "/anki" }, ["/anki"]],
])("finds the data of Anki on %s with %o", (platform, env, folders) => {
  expect(ankiDataFolders({ platform, home: "/me", env })).toEqual(folders);
});
