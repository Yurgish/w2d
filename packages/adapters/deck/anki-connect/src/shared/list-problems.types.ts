/** What a list of the settings may have. */
export interface ListItem {
  readonly id: string;
  readonly required: boolean;
  /** Why it cannot be in this list. */
  readonly refusal?: string | undefined;
}
