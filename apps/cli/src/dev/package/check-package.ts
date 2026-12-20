import { execSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FILES = ["README.md", "dist/LICENSE", "dist/THIRD-PARTY-LICENSES.txt", "dist/index.js"];

/** Installs the package as a user does: finds what works only inside this repo. */
const folder = mkdtempSync(join(tmpdir(), "w2d-package-"));
try {
  execSync(`pnpm pack --pack-destination "${folder}"`, { stdio: "ignore" });
  const [archive] = readdirSync(folder);
  writeFileSync(join(folder, "package.json"), '{ "private": true }');
  run(`npm install --no-audit --no-fund "./${archive}"`);

  const installed = join(folder, "node_modules", "words2deck");
  const missing = FILES.filter((file) => !existsSync(join(installed, file)));
  if (missing.length > 0) {
    throw new Error(`Not in the package: ${missing.join(", ")}`);
  }

  run("npx --no-install w2d --help");
  const version = run("npx --no-install w2d --version").trim();
  process.stdout.write(`w2d ${version} starts after the install\n`);
} finally {
  rmSync(folder, { recursive: true, maxRetries: 5 });
}

function run(command: string): string {
  return execSync(command, { cwd: folder, encoding: "utf8" });
}
