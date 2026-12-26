import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import { providerLabels } from "#present/provider-labels.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { languageName } from "#shared/language-name.ts";

export function describeCliError(error: CliError): string {
  switch (error.code) {
    case "config_invalid":
      return `Wrong settings in ${error.path}\n${error.detail}`;
    case "config_not_json":
      return `${error.path} is not valid JSON: ${error.detail}`;

    case "api_key_missing":
      return `No API key for ${error.provider}: run "w2d setup", or set ${apiKeyVariable(error.provider)}`;
    case "environment_key_rejected":
      return `${providerLabels[error.provider].name} did not accept the key in ${apiKeyVariable(error.provider)}: ${error.detail}`;
    case "keychain_failed":
      return describeKeychainError(error);

    case "log_unreadable":
      return `Cannot read the log: ${error.detail}`;
    case "log_turned_off":
      return `The log is off until the next start: ${error.detail}`;
    case "log_empty":
      return "The log is empty";
    case "word_not_in_log":
      return `"${error.word}" is not in the log`;

    case "piper_not_ready":
      return 'The generated voice is not installed, so words without a recording get no audio: run "w2d config piper"';
    case "deck_name_empty":
      return 'Every part of the deck name needs a name, e.g. "w2d::English"';
    case "no_card_backup":
      return "There is nothing to undo: w2d has not changed the look of these cards yet";
    case "preset_and_option":
      return "Give either a preset or an option, not both";
    case "settings_missing":
      return 'No settings yet: run "w2d setup"';
    case "piper_unsupported":
      return "The generated voice has no build for this system";
    case "piper_no_voices":
      return `Piper has no voice for ${languageName(error.language) ?? error.language}`;
    case "piper_unknown_voice":
      return `Piper has no voice ${error.voice} for ${languageName(error.language) ?? error.language}: run "w2d config piper" to choose one`;
    case "piper_unknown_speaker":
      return `The voice ${error.voice} has speakers from 0 to ${error.speakers - 1}`;
    case "piper_failed":
      return `The generated voice does not work: ${error.detail}`;

    case "no_word":
      return "Nothing to add: give a word, a list with --file, or use --clipboard, --image, or --left";
    case "word_and_list":
      return "Give either a word, or a list with --file or --left";
    case "clipboard_empty":
      return "There is no text or picture in the clipboard: copy it first";
    case "clipboard_no_program":
      return "Cannot read the clipboard: install wl-clipboard (Wayland) or xclip (X11)";
    case "clipboard_unreadable":
      return `Cannot read the clipboard: ${error.detail}`;
    case "image_file_unreadable":
      return `Cannot read ${error.path}: ${error.detail}`;
    case "image_language_unsupported":
      return `w2d cannot read pictures in ${languageName(error.language) ?? error.language} yet`;
    case "image_reader_failed":
      return `Cannot read the picture: ${error.detail}`;
    case "image_format_unknown":
      return "This is not a picture that w2d can read: use PNG, JPEG, WebP, or GIF";
    case "image_without_text":
      return "No clear text was found in the picture, so nothing was sent to the AI";
    case "list_empty":
      return "The list has no words";
    case "list_unreadable":
      return `Cannot read ${error.path} as a text file in UTF-8: ${error.detail}`;
    case "list_exists":
      return `${error.path} already exists`;
    case "list_not_saved":
      return `Cannot save ${error.path}: ${error.detail}`;
    case "list_line_without_word":
      return `Line ${error.line} of the list has no word. A line is "word" or "word | sentence"`;
    case "left_words_failed":
      return `Cannot use ${error.path}, where the words that are left are saved: ${error.detail}`;

    case "card_backup_failed":
      return `Cannot use ${error.path}, where the old look of the cards is kept, so nothing was changed in Anki: ${error.detail}`;

    case "note_backup_failed":
      return `Cannot save a copy of your notes to ${error.path}, so nothing was changed in Anki: ${error.detail}`;
    case "note_backup_unreadable":
      return `Cannot read ${error.path}, so nothing was changed in Anki. To undo another run, move this file away: ${error.detail}`;
    case "no_note_backup":
      return `There is nothing to undo: "w2d migrate" has not changed notes in the deck "${error.deck}"`;

    case "no_terminal":
      return `Run in a terminal to answer: ${error.question}`;
    case "confirmation_missing":
      return "Nothing was changed: run it in a terminal to answer, or add --yes";
    case "cancelled":
      return "Cancelled, nothing was changed";
  }
}

function describeKeychainError({
  provider,
  reason,
}: Extract<CliError, { code: "keychain_failed" }>): string {
  switch (reason.code) {
    case "unavailable":
      return `The system keychain is not available: ${reason.message}\nOn Linux it needs Secret Service, e.g. GNOME Keyring or KWallet. Or set the ${apiKeyVariable(provider)} environment variable`;
    case "failed":
      return `Could not use the system keychain: ${reason.message}`;
  }
}
