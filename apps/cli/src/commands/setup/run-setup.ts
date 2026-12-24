import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { ProviderId, resolvePreset } from "@w2d/llm-openai-compatible";
import type { Config } from "#adapters/config-file/config.schema.ts";
import { deckName } from "#adapters/config-file/deck-name.ts";
import {
  piperVoice,
  usedVoices,
  withoutPiper,
  withPiperVoice,
} from "#adapters/config-file/pronunciation/piper-settings.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import { apiKeySecretName } from "#adapters/secrets/api-key-secret-name.ts";
import { providerLabels } from "#present/provider-labels.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askAddReverse } from "./anki/ask-add-reverse.ts";
import { askDeck } from "./anki/ask-deck.ts";
import { waitForAnki } from "./anki/wait-for-anki.ts";
import { askLanguage } from "./language/ask-language.ts";
import type { PiperAnswer } from "./piper/ask-piper.ts";
import { askPiper } from "./piper/ask-piper.ts";
import { askRemoveOldVoice } from "./piper/ask-remove-old-voice.ts";
import { askWikimediaContact } from "./pronunciation/ask-wikimedia-contact.ts";
import { askApiKey } from "./provider/ask-api-key.ts";
import { askModel } from "./provider/ask-model.ts";
import { findLocalModels } from "./provider/find-local-models.ts";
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

  const chosen = await terminal.select(
    "Which AI should write your notes?",
    ProviderId.options.map((id) => ({ value: id, label: providerLabels[id].choice })),
    current?.llm.provider,
  );
  if (!chosen.ok) {
    return chosen;
  }
  const provider = ProviderId.parse(chosen.value);
  const { options, needsKey } = resolvePreset(provider, undefined);
  const access = needsKey
    ? await askApiKey(provider, options.baseUrl, deps)
    : ok(await findLocalModels(provider, options, deps));
  if (!access.ok) {
    return access;
  }

  const model = await askModel(terminal, {
    providerName: providerLabels[provider].name,
    defaultModel: options.model,
    current: current?.llm.provider === provider ? current.llm.model : undefined,
    models: access.value.models,
    offerAll: !needsKey,
  });
  if (!model.ok) {
    return model;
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

  const { newKey } = access.value;
  if (newKey !== undefined) {
    const saved = await deps.secrets.set(apiKeySecretName(options.baseUrl), newKey);
    if (!saved.ok) {
      return err({ code: "keychain_failed", provider, reason: saved.error });
    }
  }

  const config = await updateConfigFile(path, (file) => {
    const { model: _previous, ...llm } = section(file.llm);
    return withPiperAnswer(learningLang.value, piper.value, {
      ...file,
      profile: {
        ...section(file.profile),
        nativeLang: nativeLang.value,
        learningLang: learningLang.value,
      },
      // The default model is not written, so a better default reaches the user later.
      llm: { ...llm, provider, ...(model.value !== options.model && { model: model.value }) },
      note: { ...section(file.note), addReverse: addReverse.value },
      pronunciation: withContact(file.pronunciation, contact.value),
    });
  });
  if (!config.ok) {
    return config;
  }
  if (piper.value.kind === "voice") {
    await askRemoveOldVoice(oldVoice?.voice, usedVoices(config.value.pronunciation), deps.piper);
  }
  return chooseDeck(path, config.value, current, deps);
}

/** The other answers are already saved, so a deck left without an answer keeps them. */
async function chooseDeck(
  path: string,
  config: Config,
  current: Config | undefined,
  deps: SetupDeps,
): Promise<Result<Config, CliError>> {
  const isReady = await waitForAnki(config.anki, deps);
  const deck = await askDeck(deps.terminal, {
    learningLang: config.profile.learningLang,
    // Without `anki.deck` the notes went to the deck of the old pair of languages.
    current: current && deckName(current),
    decks: isReady ? await deps.listDecks(config.anki) : undefined,
  });
  if (!deck.ok) {
    return ok(config);
  }
  return updateConfigFile(path, (file) => ({
    ...file,
    anki: { ...section(file.anki), deck: deck.value },
  }));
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

function section(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? { ...value } : {};
}
