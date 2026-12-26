export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A line as the engine finds it. */
export interface TextLine {
  readonly text: string;
  /** Corners from the top left one, clockwise, as the text is read. */
  readonly box: readonly [Point, Point, Point, Point];
}

/** A place on a picture where the text is level. */
export interface Area {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export interface PlacedLine extends Area {
  readonly text: string;
}
