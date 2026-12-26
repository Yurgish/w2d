// oxlint-disable-next-line triple-slash-reference -- the CLI checks this file from src and sees no declaration otherwise
/// <reference path="./seek-bzip.d.ts" />
import { gunzipSync } from "node:zlib";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { ParsedTarFileItem } from "nanotar";
import { parseTar } from "nanotar";
import Bunzip from "seek-bzip";
import type { ArchiveFile, DownloadError } from "#fetch/download.types.ts";

export type Compression = "gzip" | "bzip2";

/** Files of a tar archive without its top folder, e.g. `package/` in npm. */
export function readArchive(
  data: Uint8Array,
  compression: Compression,
): Result<ArchiveFile[], DownloadError> {
  let entries: ParsedTarFileItem[];
  try {
    const tar = compression === "gzip" ? gunzipSync(data) : Bunzip.decode(data);
    // The copy is needed: nanotar reads `tar.buffer` from its start, but Node may share it with other data.
    entries = parseTar(new Uint8Array(tar));
  } catch (error) {
    return err({ code: "corrupted", message: `not an archive: ${String(error)}` });
  }
  const files: ArchiveFile[] = [];
  for (const { name, type, data: content } of entries) {
    if (type !== "file" || content === undefined) {
      continue;
    }
    const path = name.split("/").slice(1).join("/");
    // A path that leaves the folder would let an archive write anywhere.
    if (path.split("/").some((part) => part === ".." || part === "") || /^[a-z]:/i.test(path)) {
      return err({ code: "unsafe", message: `unsafe path in the archive: ${name}` });
    }
    files.push({ path, data: content });
  }
  return ok(files);
}
