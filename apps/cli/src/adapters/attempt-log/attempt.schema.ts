import { z } from "zod";
import { Diagnosis } from "#shared/diagnosis.schema.ts";
import { Question } from "./question.schema.ts";

const list = <T extends z.ZodType>(item: T) => z.array(item).readonly();

const Failure = z.object({ code: z.string(), message: z.string() });

const AiCall = z.object({
  purpose: z.enum(["analysis", "pronunciation"]),
  /** As the AI gave it. Its shape changes with time, so check it before use. */
  answer: z.unknown().optional(),
  /** Why the answer was rejected. */
  problem: z.string().optional(),
  error: Failure.optional(),
});

const Accent = z.object({ label: z.string(), regions: list(z.string()) }).nullable();

const Pronunciation = z.object({
  partsOfSpeech: list(z.string()),
  transcriptions: list(z.object({ ipa: z.string(), accent: Accent })),
  recordings: list(z.object({ id: z.string(), accent: Accent, synthetic: z.boolean().optional() })),
});

const Lookup = z.object({
  source: z.string(),
  lemma: z.string(),
  language: z.string(),
  /** `null` if the source does not know the word. */
  entry: z
    .object({ pronunciations: list(Pronunciation), isComplete: z.boolean() })
    .nullable()
    .optional(),
  error: Failure.optional(),
});

const Download = z.object({
  source: z.string(),
  id: z.string(),
  author: z.string().nullable().optional(),
  license: z.string().nullable().optional(),
  pageUrl: z.string().nullable().optional(),
  synthetic: z.boolean().optional(),
  error: Failure.optional(),
});

const PronunciationPart = z.union([
  z.object({ missing: z.enum(["not_found", "ambiguous", "source_failed"]) }),
  z.object({
    /** The transcription; a recording is described in `downloads`. */
    ipa: z.string().optional(),
    source: z.string(),
    accent: z.string().nullable(),
    substitutions: list(z.enum(["other_accent", "other_transcription"])),
  }),
]);

const Failed = z.object({ status: z.literal("failed"), error: Diagnosis });

const AttemptNote = z.discriminatedUnion("status", [
  z.object({
    status: z.enum(["added", "replaced"]),
    word: z.string(),
    /** By sense. */
    translations: list(list(z.string())),
    deck: z.string(),
    /** `null` if nobody looked for it. */
    pronunciation: z
      .object({ transcription: PronunciationPart, audio: PronunciationPart })
      .nullable(),
  }),
  /** With the translations, because it can be one of several notes. */
  z.object({ ...Failed.shape, translations: list(list(z.string())) }),
]);
export type AttemptNote = z.infer<typeof AttemptNote>;
export type SavedNote = Exclude<AttemptNote, { status: "failed" }>;

const Outcome = z.discriminatedUnion("status", [
  /** One note for each pronunciation that the user wanted. */
  z.object({ status: z.literal("finished"), notes: list(AttemptNote) }),
  Failed,
]);

const AttemptSettings = z.object({
  nativeLang: z.string(),
  learningLang: z.string(),
  provider: z.string(),
  model: z.string(),
  transcription: z.string(),
  sources: list(z.string()),
});
export type AttemptSettings = z.infer<typeof AttemptSettings>;

/** One line of the log: everything that decided what happened to a word. Never has API keys. */
export const Attempt = z.object({
  v: z.literal(3),
  at: z.iso.datetime(),
  text: z.string(),
  context: z.string().optional(),
  settings: AttemptSettings,
  ai: list(AiCall),
  questions: list(Question),
  lookups: list(Lookup),
  downloads: list(Download),
  /** Translations of the notes that already have this word, by sense. */
  duplicates: list(list(list(z.string()))),
  /** The old content of a note that was replaced: the only way to get it back. */
  replaced: list(
    z.object({
      id: z.number(),
      fields: z.record(z.string(), z.string()).readonly(),
      tags: list(z.string()),
    }),
  ),
  result: Outcome,
});
export type Attempt = z.infer<typeof Attempt>;
