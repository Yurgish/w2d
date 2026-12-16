import { spawnSync } from "node:child_process";

// Turbo has no option to hide its summary, so it is shown only when the build fails.
const { status, stdout, stderr } = spawnSync("turbo run build --output-logs=errors-only", {
  shell: true,
  encoding: "utf8",
});
if (status !== 0) {
  process.stderr.write(stdout + stderr);
  process.exitCode = 1;
}
