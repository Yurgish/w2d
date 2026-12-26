import { overlapX } from "./overlap-x.ts";
import type { PlacedLine } from "./text-line.types.ts";

/** Between the middles of two lines, in heights of a line. */
const MAX_SPACING = 1.5;
const MAX_HEIGHT_RATIO = 1.6;
/** How much of the shorter line is above or under the other one. */
const MIN_OVERLAP = 0.5;
/** A space this many times bigger than the next one is between two paragraphs. */
const PARAGRAPH_SPACING = 1.3;

/** Lines of one paragraph, subtitle, or bubble together, from top to bottom. */
export function groupLines(lines: readonly PlacedLine[]): PlacedLine[][] {
  const next = new Map<PlacedLine, PlacedLine>();
  for (const line of lines) {
    const below = nearest(
      line,
      lines.filter((other) => continues(line, other)),
    );
    if (
      below &&
      nearest(
        below,
        lines.filter((other) => continues(other, below)),
      ) === line
    ) {
      next.set(line, below);
    }
  }
  const continued = new Set(next.values());
  return lines
    .filter((line) => !continued.has(line))
    .flatMap((first) => splitByParagraphs(chainFrom(first, next)));
}

function continues(above: PlacedLine, below: PlacedLine): boolean {
  const heights = [height(above), height(below)] as const;
  const spacing = middle(below) - middle(above);
  return (
    spacing > Math.min(...heights) / 2 &&
    spacing <= (MAX_SPACING * (heights[0] + heights[1])) / 2 &&
    Math.max(...heights) <= MAX_HEIGHT_RATIO * Math.min(...heights) &&
    overlapX(above, below) >= MIN_OVERLAP * Math.min(width(above), width(below))
  );
}

/** `undefined` also when two stand side by side: a heading over columns belongs to none of them. */
function nearest(line: PlacedLine, others: readonly PlacedLine[]): PlacedLine | undefined {
  const [first, second] = others.toSorted((a, b) => distance(line, a) - distance(line, b));
  const sideBySide = first && second && distance(first, second) < height(first) / 2;
  return sideBySide ? undefined : first;
}

function chainFrom(
  first: PlacedLine,
  next: ReadonlyMap<PlacedLine, PlacedLine>,
): [PlacedLine, ...PlacedLine[]] {
  const chain: [PlacedLine, ...PlacedLine[]] = [first];
  for (let line = next.get(first); line; line = next.get(line)) {
    chain.push(line);
  }
  return chain;
}

function splitByParagraphs([first, ...rest]: readonly [
  PlacedLine,
  ...PlacedLine[],
]): PlacedLine[][] {
  const lines = [first, ...rest];
  const spacings = rest.map((line, index) => distance(lines[index] ?? first, line));
  const groups = [[first]];
  for (const [index, line] of rest.entries()) {
    const around = Math.min(
      spacings[index - 1] ?? Number.POSITIVE_INFINITY,
      spacings[index + 1] ?? Number.POSITIVE_INFINITY,
    );
    if ((spacings[index] ?? 0) > PARAGRAPH_SPACING * around) {
      groups.push([line]);
    } else {
      groups.at(-1)?.push(line);
    }
  }
  return groups;
}

function distance(a: PlacedLine, b: PlacedLine): number {
  return Math.abs(middle(a) - middle(b));
}

function middle({ top, bottom }: PlacedLine): number {
  return (top + bottom) / 2;
}

function height({ top, bottom }: PlacedLine): number {
  return bottom - top;
}

function width({ left, right }: PlacedLine): number {
  return right - left;
}
