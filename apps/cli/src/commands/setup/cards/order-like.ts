/** Keeps the order of `current`; something new goes after what usually stands before it. */
export function orderLike<Id extends string>(
  chosen: readonly Id[],
  current: readonly Id[],
  usualOrder: readonly Id[],
): Id[] {
  const ordered = current.filter((id) => chosen.includes(id));
  const added = usualOrder.filter((id) => chosen.includes(id) && !current.includes(id));
  for (const id of added) {
    const before = new Set(usualOrder.slice(0, usualOrder.indexOf(id)));
    ordered.splice(ordered.findLastIndex((other) => before.has(other)) + 1, 0, id);
  }
  return ordered;
}
