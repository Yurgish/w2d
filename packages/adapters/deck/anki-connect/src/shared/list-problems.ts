import type { ListItem } from "./list-problems.types.ts";

/** `name` tells the user which list to fix. */
export function listProblems(
  name: string,
  ids: readonly string[],
  items: readonly ListItem[],
): string[] {
  return items.flatMap(({ id, required, refusal }) => {
    const count = ids.filter((listed) => listed === id).length;
    const problems = [
      count === 0 && required ? "is required" : undefined,
      count > 0 ? refusal : undefined,
      count > 1 ? "is listed twice" : undefined,
    ];
    return problems.flatMap((problem) => (problem ? `${name}: "${id}" ${problem}` : []));
  });
}
