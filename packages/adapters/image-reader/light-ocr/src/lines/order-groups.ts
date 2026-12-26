import { overlapX } from "./overlap-x.ts";
import type { Area, PlacedLine } from "./text-line.types.ts";

/** A column is read to its end before the next one, unless something wide, like a heading, is between. */
export function orderGroups(groups: readonly (readonly PlacedLine[])[]): (readonly PlacedLine[])[] {
  const left = groups
    .map((lines) => ({ lines, area: areaOf(lines) }))
    .toSorted((a, b) => a.area.top - b.area.top);
  const areas = left.map(({ area }) => area);
  const earlier = new Map(
    areas.map((area) => [area, new Set(areas.filter((other) => isBefore(other, area, areas)))]),
  );
  const ordered: (readonly PlacedLine[])[] = [];
  while (left.length > 0) {
    const free = left.findIndex(({ area }) => earlier.get(area)?.size === 0);
    // Overlapping groups can wait for each other in a circle: then the highest one goes first.
    const [group] = left.splice(Math.max(free, 0), 1);
    if (group) {
      ordered.push(group.lines);
      for (const waiting of earlier.values()) {
        waiting.delete(group.area);
      }
    }
  }
  return ordered;
}

function isBefore(a: Area, b: Area, all: readonly Area[]): boolean {
  if (a === b) {
    return false;
  }
  if (overlapX(a, b) > 0) {
    return a.top < b.top;
  }
  return a.left < b.left && !all.some((other) => separates(other, a, b));
}

/** The left one is under `wide` and the right one is over it. */
function separates(wide: Area, left: Area, right: Area): boolean {
  return (
    overlapX(wide, left) > 0 &&
    overlapX(wide, right) > 0 &&
    wide.top < left.top &&
    wide.top > right.top
  );
}

function areaOf(lines: readonly PlacedLine[]): Area {
  return {
    left: Math.min(...lines.map(({ left }) => left)),
    right: Math.max(...lines.map(({ right }) => right)),
    top: Math.min(...lines.map(({ top }) => top)),
    bottom: Math.max(...lines.map(({ bottom }) => bottom)),
  };
}
