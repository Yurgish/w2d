import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { piperVoice, withVoice } from "#adapters/config-file/pronunciation/piper-settings.ts";
import type { PiperVoice } from "#adapters/config-file/pronunciation/piper-voice.schema.ts";
import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import { sourcesFor, withSources } from "#adapters/config-file/pronunciation/source-settings.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { AudioRequest } from "#commands/config/audio/audio-request.types.ts";
import { askPiperVoice } from "#commands/setup/piper/ask-piper-voice.ts";
import { askSources } from "#commands/setup/pronunciation/ask-sources.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import { createPiperDeps } from "#composition/piper/create-piper-deps.ts";
import type { ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { loadSettings } from "./load-settings.ts";

/** `w2d config audio`: the sources of the language you learn, in their order, or none. */
export async function configureAudio(
  { sources, off }: AudioRequest,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<ConfigOutcome, CliError>> {
  const { configPath } = environment;
  const config = await loadSettings(configPath);
  if (!config.ok) {
    return config;
  }
  const { learningLang } = config.value.profile;
  const chosen =
    off || sources.length > 0
      ? ok(off ? [] : [...new Set(sources)])
      : await askSources(sourcesFor(config.value.pronunciation, learningLang), terminal);
  if (!chosen.ok) {
    return chosen;
  }
  const voice = await findVoice(chosen.value, config.value, environment, terminal);
  if (!voice.ok) {
    return voice;
  }
  const saved = await updateConfigFile(configPath, (file) => {
    const withList = withSources(file, learningLang, chosen.value);
    return voice.value === undefined ? withList : withVoice(withList, learningLang, voice.value);
  });
  return saved.ok ? ok({ kind: "audio", sources: chosen.value }) : saved;
}

/** Piper without a voice says nothing, so the user chooses one, or a script is told to. */
async function findVoice(
  sources: readonly SourceName[],
  config: Config,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<PiperVoice | undefined, CliError>> {
  const { learningLang } = config.profile;
  if (!sources.includes("piper") || piperVoice(config.pronunciation, learningLang)) {
    return ok(undefined);
  }
  if (!terminal.interactive) {
    return err({ code: "piper_not_ready" });
  }
  return askPiperVoice(learningLang, undefined, createPiperDeps(environment, terminal));
}
