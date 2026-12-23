import { join } from "node:path";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { DownloadError } from "#download/download.types.ts";
import { downloadVerified } from "#download/download-verified.ts";
import { installFiles } from "#download/install-files.ts";
import { readArchive } from "#download/read-archive.ts";
import { ENGINE_PACKAGES, ENGINE_VERSION, nativePackage } from "./engine-packages.ts";
import { engineFolder } from "./piper-folders.ts";

/** The wrapper finds the native package next to it, as npm would install them. */
export async function installEngine(
  folder: string,
  { platform, arch, fetch }: { platform: string; arch: string; fetch: typeof globalThis.fetch },
): Promise<Result<undefined, DownloadError>> {
  const native = nativePackage(platform, arch);
  if (native === undefined) {
    return err({ code: "unavailable", message: `no voice engine for ${platform}-${arch}` });
  }
  for (const name of ["sherpa-onnx-node", native]) {
    const url = `https://registry.npmjs.org/${name}/-/${name}-${ENGINE_VERSION}.tgz`;
    const checksum = {
      algorithm: "sha512",
      digest: ENGINE_PACKAGES[name] ?? "",
      encoding: "base64",
    } as const;
    const data = await downloadVerified(url, checksum, fetch);
    if (!data.ok) {
      return data;
    }
    const files = readArchive(data.value, "gzip");
    if (!files.ok) {
      return files;
    }
    await installFiles(join(engineFolder(folder), "node_modules", name), files.value);
  }
  return ok(undefined);
}
