import { z } from "zod";
import { showOutput } from "#adapters/terminal/show-output.ts";
import { loadRepoEnv } from "#composition/environment/load-repo-env.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { resetSandbox } from "./reset-sandbox.ts";
import { SANDBOX_ENV } from "./sandbox.ts";
import { SandboxPart } from "./sandbox-part.schema.ts";

const named = z.array(SandboxPart).safeParse(process.argv.slice(2));
if (named.success) {
  loadRepoEnv();
  const parts = named.data.length > 0 ? named.data : SandboxPart.options;
  const env = { ...process.env, ...SANDBOX_ENV };
  const { lines, ok } = await resetSandbox(parts, env, process.platform);
  process.stdout.write(`${lines.join("\n")}\n`);
  process.exitCode = ok ? 0 : 1;
} else {
  showOutput(describeFailure(`Use: pnpm dev:cli:reset [${SandboxPart.options.join("] [")}]`));
}
