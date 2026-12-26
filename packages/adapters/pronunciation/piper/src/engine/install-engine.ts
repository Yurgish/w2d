import type { Result } from "@w2d/core";
import { err } from "@w2d/core";
import type { DownloadError } from "@w2d/download";
import { installNpmPackages } from "@w2d/download";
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
  const packages = ["sherpa-onnx-node", native].map((name) => ({
    name,
    version: ENGINE_VERSION,
    sha512: ENGINE_PACKAGES[name] ?? "",
  }));
  return installNpmPackages(engineFolder(folder), packages, fetch);
}
