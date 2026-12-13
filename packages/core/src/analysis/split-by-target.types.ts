export interface TextSegment {
  readonly text: string;
  /** True for the pieces that form the learned item. */
  readonly isTarget: boolean;
}
