import type { AddWordResult } from "#shared/add-word-result.types.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { WordOutcome } from "#shared/list-report.types.ts";

/** A word with several notes is left if any of them can still be added. */
export function sortResult(result: AddWordResult): WordOutcome {
  const problems = result.ok
    ? result.value.flatMap((note) => (note.ok ? [] : [note.error.error]))
    : [result.error];
  const outcomes = problems.map(sortProblem);
  const left = outcomes.filter((outcome) => outcome.kind === "left");
  const [firstLeft] = left;
  if (firstLeft) {
    return left.find((outcome) => outcome.stopsList) ?? firstLeft;
  }

  const notes = result.ok ? result.value.flatMap((note) => (note.ok ? [note.value] : [])) : [];
  const [problem] = outcomes;
  return problem && notes.length === 0 ? problem : { kind: "added", notes };
}

function sortProblem(error: Diagnosis): WordOutcome {
  switch (error.code) {
    case "anki_not_installed":
    case "anki_connect_missing":
    case "anki_unavailable":
    case "anki_unauthorized":
    case "note_type_mismatch":
    case "llm_unauthorized":
    case "llm_rate_limited":
    case "llm_no_answer":
    case "llm_model_missing":
      return { kind: "left", error, stopsList: true };

    case "llm_invalid_response":
    case "llm_unavailable":
    case "wrong_answer":
    case "rejected":
    case "cancelled":
    case "unanswered":
    case "unexpected":
      return { kind: "left", error };

    case "not_found":
    case "unclear":
    case "wrong_language":
    case "empty_input":
      return { kind: "rejected", error };

    case "duplicate":
    case "skipped":
      return { kind: "known" };
  }
}
