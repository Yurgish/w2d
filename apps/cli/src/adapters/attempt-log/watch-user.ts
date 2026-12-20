import type { Reading, Refusal, Sense, UserChoice } from "@w2d/core";
import type { AttemptEvents } from "./log.types.ts";
import type { Refused } from "./question.schema.ts";

/** The same user, but every question and its answer are also added to `questions`. */
export function watchUser(user: UserChoice, { questions }: AttemptEvents): UserChoice {
  return {
    async confirmSpelling(corrected) {
      const reply = await user.confirmSpelling(corrected);
      const answer = reply.ok ? "accepted" : refused(reply.error);
      questions.push({ kind: "spelling", corrected, answer });
      return reply;
    },

    async chooseOptions(question, options) {
      const reply = await user.chooseOptions(question, options);
      const answer = reply.ok ? reply.value : refused(reply.error);
      questions.push({ kind: "option", question, options, answer });
      return reply;
    },

    async chooseReadings(lemma, readings) {
      const reply = await user.chooseReadings(lemma, readings);
      const answer = reply.ok ? reply.value.map(summarize) : refused(reply.error);
      questions.push({ kind: "readings", lemma, offered: readings.map(summarize), answer });
      return reply;
    },

    async decideDuplicate(entry, existing, suggested) {
      const reply = await user.decideDuplicate(entry, existing, suggested);
      const answer = reply.ok ? reply.value.kind : refused(reply.error);
      questions.push({ kind: "duplicate", word: entry.analysis.lemma, answer });
      return reply;
    },
  };
}

function refused({ code }: Refusal): Refused {
  return { refused: code };
}

function summarize({ senses, transcription }: Reading<Sense>) {
  return {
    ipa: transcription.ok ? transcription.value.value : null,
    translations: senses.map(({ translations }) => translations),
  };
}
