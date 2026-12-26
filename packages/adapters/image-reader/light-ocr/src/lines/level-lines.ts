import type { PlacedLine, Point, TextLine } from "./text-line.types.ts";

/** Places of the lines as if the photo was not tilted: otherwise a long line seems to overlap the next one. */
export function levelLines(lines: readonly TextLine[]): PlacedLine[] {
  const angles = lines.map(({ box: [start, end] }) => Math.atan2(end.y - start.y, end.x - start.x));
  const tilt = angles.toSorted((a, b) => a - b)[Math.floor(angles.length / 2)] ?? 0;
  return lines.map(({ text, box }) => {
    const [topLeft, topRight, bottomRight, bottomLeft] = box;
    return {
      text,
      left: middle(topLeft, bottomLeft, tilt).x,
      right: middle(topRight, bottomRight, tilt).x,
      top: middle(topLeft, topRight, tilt).y,
      bottom: middle(bottomLeft, bottomRight, tilt).y,
    };
  });
}

function middle(a: Point, b: Point, tilt: number): Point {
  const x = (a.x + b.x) / 2;
  const y = (a.y + b.y) / 2;
  return {
    x: x * Math.cos(tilt) + y * Math.sin(tilt),
    y: y * Math.cos(tilt) - x * Math.sin(tilt),
  };
}
