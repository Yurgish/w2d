import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { z } from "zod";
import type { CliError } from "../shared/cli-error.types.ts";
import { Config } from "./config.schema.ts";

export function checkConfig(json: unknown, path: string): Result<Config, CliError> {
  const parsed = Config.safeParse(json);
  return parsed.success
    ? ok(parsed.data)
    : err({
        code: "config",
        message: `Wrong settings in ${path}\n${z.prettifyError(parsed.error)}`,
      });
}
