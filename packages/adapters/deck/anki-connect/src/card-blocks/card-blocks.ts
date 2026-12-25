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
import type { CardBlock } from "./card-block.types.ts";

const blocks = [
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
export type BlockId = (typeof blocks)[number]["id"];

/** In the order of the menu and of the docs. A new block is its own file and a line above. */
export const CARD_BLOCKS: readonly CardBlock<BlockId>[] = blocks;
