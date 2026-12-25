import { audio } from "./blocks/audio.ts";
import { context } from "./blocks/context.ts";
import { example } from "./blocks/example.ts";
import { forms } from "./blocks/forms.ts";
import { image } from "./blocks/image.ts";
import { notes } from "./blocks/notes.ts";
import { partOfSpeech } from "./blocks/part-of-speech.ts";
import { reading } from "./blocks/reading.ts";
import { senses } from "./blocks/senses.ts";
import { translation } from "./blocks/translation.ts";
import { word } from "./blocks/word.ts";

/** In the order of the menu and of the docs. A new block is its own file and a line here. */
export const CARD_BLOCKS = [
  word,
  partOfSpeech,
  reading,
  audio,
  example,
  translation,
  senses,
  forms,
  context,
  notes,
  image,
] as const;
export type BlockId = (typeof CARD_BLOCKS)[number]["id"];
