import { join } from "node:path";
import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { readArchive } from "#archive/read-archive.ts";
import type { ArchiveFile, DownloadError } from "#fetch/download.types.ts";
import { downloadVerified } from "#fetch/download-verified.ts";
import { installFiles } from "./install-files.ts";
import type { NpmPackage } from "./npm-package.types.ts";

/**
 * Puts the packages into `node_modules` of `folder`, where they find each other as if npm installed them.
 * All of them or none: if one fails, or the program is stopped, `folder` stays as it was.
 */
export async function installNpmPackages(
  folder: string,
  packages: readonly NpmPackage[],
  fetchFn: typeof fetch,
): Promise<Result<undefined, DownloadError>> {
  const installed: ArchiveFile[] = [];
  for (const { name, version, sha512 } of packages) {
    const data = await downloadVerified(
      packageUrl(name, version),
      { algorithm: "sha512", digest: sha512, encoding: "base64" },
      fetchFn,
    );
    if (!data.ok) {
      return data;
    }
    const files = readArchive(data.value, "gzip");
    if (!files.ok) {
      return files;
    }
    installed.push(...files.value.map(({ path, data }) => ({ path: `${name}/${path}`, data })));
  }
  await installFiles(join(folder, "node_modules"), installed);
  return ok(undefined);
}

/** The name of the file has no scope: `@a/b` is in `b-1.0.0.tgz`. */
function packageUrl(name: string, version: string): string {
  const file = name.slice(name.indexOf("/") + 1);
  return `https://registry.npmjs.org/${name}/-/${file}-${version}.tgz`;
}
