import type { LabelChoice } from "#labels/label-choice.schema.ts";
import type { CardLayout } from "./card-layout.types.ts";

/** Explains in the language that the user already knows. */
const beginner: CardLayout = {
  forward: { front: ["word", "audio"], back: ["forms", "senses", "context"] },
  reverse: { front: ["translation"], back: ["word", "audio", "forms", "senses", "context"] },
  senses: ["translation", "definitionNative", "examples", "exampleTranslation"],
  folded: [],
};

/** The way from one language to the other: the harder text first, the easier one after a tap. */
const intermediate: CardLayout = {
  forward: {
    front: ["word", "partOfSpeech", "reading", "audio", "example"],
    back: ["forms", "senses", "context"],
  },
  reverse: {
    front: ["translation", "partOfSpeech"],
    back: ["word", "reading", "audio", "forms", "senses", "context"],
  },
  senses: [
    "translation",
    "definition",
    "definitionNative",
    "examples",
    "exampleTranslation",
    "synonyms",
  ],
  folded: ["definitionNative"],
};

/** Everything in the learned language; even the translation needs a tap. */
const advanced: CardLayout = {
  forward: { front: ["word", "example"], back: ["reading", "audio", "forms", "senses", "context"] },
  reverse: {
    front: ["translation"],
    back: ["word", "reading", "audio", "forms", "senses", "context"],
  },
  senses: ["translation", "definition", "examples", "synonyms", "antonyms", "register"],
  folded: ["translation"],
};

const minimal: CardLayout = {
  forward: { front: ["word", "audio"], back: ["senses"] },
  reverse: { front: ["translation"], back: ["word", "audio", "senses"] },
  senses: ["translation", "examples"],
  folded: [],
};

export const PRESET_IDS = ["beginner", "intermediate", "advanced", "minimal"] as const;
export type PresetId = (typeof PRESET_IDS)[number];
export const PRESETS: Readonly<Record<PresetId, CardLayout>> = {
  beginner,
  intermediate,
  advanced,
  minimal,
};
export const DEFAULT_PRESET: PresetId = "intermediate";

/** Apart from the layout, because the labels are written into the note and matter for new ones. */
export const PRESET_LABELS: Readonly<Record<PresetId, LabelChoice>> = {
  beginner: "native",
  intermediate: "learning",
  advanced: "learning",
  minimal: "learning",
};
