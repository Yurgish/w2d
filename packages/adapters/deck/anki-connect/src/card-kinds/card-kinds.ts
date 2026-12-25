import type { CardKind } from "./card-kind.types.ts";
import { forward } from "./kinds/forward.ts";
import { reverse } from "./kinds/reverse.ts";

const kinds = [forward, reverse] as const;
export type CardKindId = (typeof kinds)[number]["id"];

/** The only list of cards. A new one is its own file, an item here, and lists in the presets. */
export const CARD_KINDS: readonly CardKind<CardKindId>[] = kinds;
