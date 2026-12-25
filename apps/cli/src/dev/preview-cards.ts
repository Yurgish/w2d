import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { openPage } from "#adapters/terminal/open-page.ts";
import { previewFiles } from "./preview-files.ts";
import { SANDBOX_FOLDER } from "./sandbox.ts";

const folder = join(SANDBOX_FOLDER, "cards");
const files = Object.entries(previewFiles(process.argv[2] ?? "de"));

await mkdir(folder, { recursive: true });
await Promise.all(files.map(([name, content]) => writeFile(join(folder, name), content)));
process.stdout.write(`${files.map(([name]) => join(folder, name)).join("\n")}\n`);
openPage(join(folder, "preview.html"), process.platform);
