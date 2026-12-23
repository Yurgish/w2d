import { rm } from "node:fs/promises";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { loadConfig } from "#adapters/config-file/load-config.ts";
import { piperVoice, withoutPiper, withPiperVoice } from "#adapters/config-file/piper-settings.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { PiperRequest } from "#commands/config/piper/piper-request.types.ts";
import { askPiperVoice, installPiperVoice } from "#commands/setup/piper/ask-piper-voice.ts";
import { askRemoveOldVoice } from "#commands/setup/piper/ask-remove-old-voice.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { PiperOutcome } from "#shared/piper-outcome.types.ts";
import { createPiperDeps } from "./create-piper-deps.ts";

/** `w2d config piper`: the same choice as in setup, or a voice and a switch for scripts. */
export async function configurePiper(
  { voice, off, remove }: PiperRequest,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<PiperOutcome, CliError>> {
  const { configPath, piperFolder } = environment;
  const config = await loadConfig(configPath);
  if (!config.ok) {
    return config;
  }
  if (config.value === undefined) {
    return err({ code: "settings_missing" });
  }
  if (off || remove) {
    const saved = await updateConfigFile(configPath, withoutPiper);
    if (!saved.ok) {
      return saved;
    }
    if (remove) {
      await rm(piperFolder, { recursive: true, force: true });
    }
    return ok({ kind: remove ? "removed" : "off", folder: piperFolder });
  }

  const deps = createPiperDeps(environment, terminal);
  const { learningLang } = config.value.profile;
  const oldVoice = piperVoice(config.value.pronunciation, learningLang);
  const chosen =
    voice === undefined
      ? await askPiperVoice(learningLang, oldVoice, deps)
      : await installPiperVoice(learningLang, voice, deps);
  if (!chosen.ok) {
    return chosen;
  }
  const saved = await updateConfigFile(configPath, (file) =>
    withPiperVoice(file, learningLang, chosen.value),
  );
  if (!saved.ok) {
    return saved;
  }
  await askRemoveOldVoice(oldVoice, Object.values(saved.value.pronunciation.piper.voices), deps);
  return ok({ kind: "voice", voice: chosen.value, language: learningLang });
}
