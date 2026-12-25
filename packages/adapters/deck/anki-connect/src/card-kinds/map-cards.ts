import type { CardKind } from "./card-kind.types.ts";
import type { CardKindId } from "./card-kinds.ts";
import { CARD_KINDS } from "./card-kinds.ts";

/** A value for each kind of card, by its id. */
export function mapCards<T>(map: (card: CardKind<CardKindId>) => T): Record<CardKindId, T> {
  const entries = CARD_KINDS.map((card) => [card.id, map(card)] as const);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- fromEntries forgets the keys, and the list has every id
  return Object.fromEntries(entries) as Record<CardKindId, T>;
}
