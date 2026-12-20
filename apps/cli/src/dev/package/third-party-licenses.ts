import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Rolldown } from "tsdown";
import { z } from "zod";

const Manifest = z.object({ name: z.string(), version: z.string(), license: z.string() });

/** The licenses of the libraries ask to keep their texts in every copy of the code. */
export function thirdPartyLicenses(fileName: string): Rolldown.Plugin {
  return {
    name: "third-party-licenses",
    generateBundle(_options, bundle) {
      const modules = Object.values(bundle).flatMap((file) =>
        file.type === "chunk" ? file.moduleIds : [],
      );
      const folders = new Set(modules.filter(isLibrary).map(findPackage));
      const source = [...folders]
        .map(readLicense)
        .toSorted()
        .join(`\n${"-".repeat(80)}\n\n`);
      this.emitFile({ type: "asset", fileName, source });
    },
  };
}

function isLibrary(module: string): boolean {
  return /[\\/]node_modules[\\/]/u.test(module);
}

/** Some libraries have a `package.json` without a name in their subfolders. */
function findPackage(module: string): string {
  let folder = dirname(module);
  while (!isNamedPackage(join(folder, "package.json"))) {
    folder = dirname(folder);
  }
  return folder;
}

function isNamedPackage(file: string): boolean {
  return existsSync(file) && Manifest.safeParse(JSON.parse(readFileSync(file, "utf8"))).success;
}

function readLicense(folder: string): string {
  const { name, version, license } = Manifest.parse(
    JSON.parse(readFileSync(join(folder, "package.json"), "utf8")),
  );
  const texts = readdirSync(folder)
    .filter((file) => /^(?:licen[cs]e|notice)/iu.test(file))
    .map((file) => readFileSync(join(folder, file), "utf8").trim());
  if (texts.length === 0) {
    texts.push(`The package has no license file, see https://www.npmjs.com/package/${name}`);
  }
  return `${name} ${version} (${license})\n\n${texts.join("\n\n")}\n`;
}
