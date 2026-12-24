import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { DownloadError } from "#download/download.types.ts";
import { downloadVerified } from "#download/download-verified.ts";
import { installFiles } from "#download/install-files.ts";
import { readArchive } from "#download/read-archive.ts";
import { voiceFolder } from "#engine/piper-folders.ts";
import type { Voice } from "#voices/voice.types.ts";

export async function installVoice(
  folder: string,
  { key, url, sha256 }: Voice,
  fetchFn: typeof fetch,
): Promise<Result<undefined, DownloadError>> {
  const data = await downloadVerified(
    url,
    { algorithm: "sha256", digest: sha256, encoding: "hex" },
    fetchFn,
  );
  if (!data.ok) {
    return data;
  }
  const files = readArchive(data.value, "bzip2");
  if (!files.ok) {
    return files;
  }
  await installFiles(voiceFolder(folder, key), files.value);
  return ok(undefined);
}
