export interface FoundNote {
  readonly id: number;
  readonly tags: readonly string[];
  /** HTML by the name of the field. */
  readonly fields: Readonly<Record<string, string>>;
  /** Ids of its cards: the review history belongs to them. */
  readonly cards: readonly number[];
}
