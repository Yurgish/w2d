import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { withProvider } from "#adapters/config-file/llm-settings.ts";
import {
  piperVoice,
  usedVoices,
  withoutPiper,
  withPiperVoice,
} from "#adapters/config-file/pronunciation/piper-settings.ts";
import { section } from "#adapters/config-file/section.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askAddReverse } from "./anki/ask-add-reverse.ts";
import { chooseDeck } from "./anki/choose-deck.ts";
import { askLanguage } from "./language/ask-language.ts";
import type { PiperAnswer } from "./piper/ask-piper.ts";
import { askPiper } from "./piper/ask-piper.ts";
import { askRemoveOldVoice } from "./piper/ask-remove-old-voice.ts";
import { askWikimediaContact } from "./pronunciation/ask-wikimedia-contact.ts";
import { askProvider } from "./provider/ask-provider.ts";
import { saveApiKey } from "./provider/save-api-key.ts";
import type { SetupDeps } from "./setup.types.ts";

/** `current` gives the suggested answers; the file keeps everything the questions do not touch. */
export async function runSetup(
  path: string,
  current: Config | undefined,
  deps: SetupDeps,
): Promise<Result<Config, CliError>> {
  const { terminal } = deps;
  const nativeLang = await askLanguage(terminal, "Your native language?", {
    suggested: current?.profile.nativeLang,
  });
  if (!nativeLang.ok) {
    return nativeLang;
  }
  const learningLang = await askLanguage(terminal, "Which language are you learning?", {
    suggested: current?.profile.learningLang,
    taken: nativeLang.value,
  });
  if (!learningLang.ok) {
    return learningLang;
  }

  const provider = await askProvider(current?.llm, deps);
  if (!provider.ok) {
    return provider;
  }
  const addReverse = await askAddReverse(terminal, current?.note.addReverse ?? true);
  if (!addReverse.ok) {
    return addReverse;
  }
  const contact = await askWikimediaContact(terminal, current?.pronunciation.wikimedia.contact);
  if (!contact.ok) {
    return contact;
  }
  const oldVoice = current && piperVoice(current.pronunciation, learningLang.value);
  const isPiperOn = current?.pronunciation.sources.includes("piper") ?? false;
  const piper = await askPiper(
    learningLang.value,
    { isOn: isPiperOn, voice: oldVoice },
    deps.piper,
  );
  if (!piper.ok) {
    return piper;
  }

  const keySaved = await saveApiKey(provider.value, deps.secrets);
  if (!keySaved.ok) {
    return keySaved;
  }

  const config = await updateConfigFile(path, (file) => {
    const answered = {
      ...file,
      profile: {
        ...section(file.profile),
        nativeLang: nativeLang.value,
        learningLang: learningLang.value,
      },
      note: { ...section(file.note), addReverse: addReverse.value },
      pronunciation: withContact(file.pronunciation, contact.value),
    };
    return withPiperAnswer(learningLang.value, piper.value, withProvider(answered, provider.value));
  });
  if (!config.ok) {
    return config;
  }
  if (piper.value.kind === "voice") {
    await askRemoveOldVoice(oldVoice?.voice, usedVoices(config.value.pronunciation), deps.piper);
  }
  // The other answers are already saved, so a deck left without an answer keeps them.
  const withDeck = await chooseDeck(path, config.value, current, deps);
  const isUnanswered =
    !withDeck.ok && (withDeck.error.code === "cancelled" || withDeck.error.code === "no_terminal");
  return isUnanswered ? ok(config.value) : withDeck;
}

function withPiperAnswer(
  language: string,
  answer: PiperAnswer,
  file: Record<string, unknown>,
): Record<string, unknown> {
  switch (answer.kind) {
    case "voice":
      return withPiperVoice(file, language, answer.choice);
    case "off":
      return withoutPiper(file);
    case "keep":
      return file;
  }
}

/** `undefined` is not written, so a removed contact leaves no empty sections. */
function withContact(file: unknown, contact: string | undefined) {
  const { wikimedia, ...pronunciation } = section(file);
  const { contact: _previous, ...rest } = section(wikimedia);
  const updated = contact === undefined ? rest : { ...rest, contact };
  const merged = isEmpty(updated) ? pronunciation : { ...pronunciation, wikimedia: updated };
  return isEmpty(merged) ? undefined : merged;
}

function isEmpty(value: object): boolean {
  return Object.keys(value).length === 0;
}
