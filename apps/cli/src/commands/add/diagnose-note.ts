import type { NoteError } from "@w2d/core";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { Diagnose } from "./add-word.types.ts";

export function diagnoseNote(error: NoteError, diagnose: Diagnose): Diagnosis {
  switch (error.code) {
    case "skipped":
      return { code: "skipped" };
    case "cancelled":
    case "unanswered":
      return { code: error.code, detail: error.message };
    default:
      return diagnose.deckError(error);
  }
}
