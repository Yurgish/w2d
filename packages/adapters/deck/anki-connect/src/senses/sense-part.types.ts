/** A part of one meaning that the user can turn on, off, and move. */
export interface SensePart {
  readonly id: string;
  readonly required?: true;
  /** The part that it belongs to and cannot be shown without. */
  readonly inside?: string;
}
