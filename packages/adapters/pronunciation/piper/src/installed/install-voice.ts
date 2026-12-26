import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { DownloadError } from "@w2d/download";
import { downloadVerified, installFiles, readArchive } from "@w2d/download";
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
