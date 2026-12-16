import { EntryType, PartOfSpeech, TranscriptionStyle } from "@w2d/core";
import { z } from "zod";

const Accepted = z.array(z.string().min(1)).min(1);

export const PronunciationCase = z.strictObject({
  note: z.string().optional(),
  lemma: z.string().min(1),
  /** With a region it also chooses the accent. */
  language: z.string(),
  entryType: EntryType.default("word"),
  partsOfSpeech: z.array(PartOfSpeech).min(1),
  /** What is right for the learner, even if the program cannot do it yet. */
  expect: z.strictObject({
    /** Any of these, or a reason like `ambiguous` if it must stay empty. */
    transcription: Accepted,
    /** The same with names of files on Commons. */
    audio: Accepted,
  }),
  /** Why the case is expected to fail for now. */
  knownProblem: z.string().optional(),
});
export type PronunciationCase = z.infer<typeof PronunciationCase>;

export const PronunciationSet = z.strictObject({
  style: TranscriptionStyle,
  cases: z.array(PronunciationCase).min(1),
});
export type PronunciationSet = z.infer<typeof PronunciationSet>;
