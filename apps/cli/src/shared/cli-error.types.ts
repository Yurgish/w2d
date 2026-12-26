import type { SecretError } from "@w2d/core";
import type { ProviderId } from "@w2d/llm-openai-compatible";

/** What can go wrong in the CLI itself. `detail` is the original message. */
export type CliError =
  | {
      readonly code: "config_invalid" | "config_not_json";
      readonly path: string;
      readonly detail: string;
    }
  | { readonly code: "api_key_missing"; readonly provider: ProviderId }
  | {
      readonly code: "environment_key_rejected";
      readonly provider: ProviderId;
      readonly detail: string;
    }
  | {
      readonly code: "keychain_failed";
      readonly provider: ProviderId;
      readonly reason: SecretError;
    }
  | { readonly code: "log_unreadable" | "log_turned_off"; readonly detail: string }
  | { readonly code: "log_empty" }
  | { readonly code: "word_not_in_log"; readonly word: string }
  | { readonly code: "no_word" | "word_and_list" | "list_empty" }
  | { readonly code: "clipboard_empty" | "clipboard_no_program" }
  | { readonly code: "clipboard_unreadable"; readonly detail: string }
  | { readonly code: "image_file_unreadable"; readonly path: string; readonly detail: string }
  | { readonly code: "image_language_unsupported"; readonly language: string }
  | { readonly code: "image_reader_failed"; readonly detail: string }
  | { readonly code: "image_format_unknown" | "image_without_text" }
  | { readonly code: "list_exists"; readonly path: string }
  | {
      readonly code:
        | "list_unreadable"
        | "list_not_saved"
        | "left_words_failed"
        | "card_backup_failed"
        | "note_backup_failed"
        | "note_backup_unreadable";
      readonly path: string;
      readonly detail: string;
    }
  | { readonly code: "list_line_without_word"; readonly line: number }
  | { readonly code: "no_terminal"; readonly question: string }
  | { readonly code: "cancelled" }
  | { readonly code: "confirmation_missing" }
  | { readonly code: "no_note_backup"; readonly deck: string }
  | { readonly code: "piper_not_ready" | "piper_unsupported" | "settings_missing" }
  | { readonly code: "deck_name_empty" | "preset_and_option" | "no_card_backup" }
  | { readonly code: "piper_no_voices"; readonly language: string }
  | { readonly code: "piper_unknown_voice"; readonly voice: string; readonly language: string }
  | { readonly code: "piper_unknown_speaker"; readonly voice: string; readonly speakers: number }
  | { readonly code: "piper_failed"; readonly detail: string };
