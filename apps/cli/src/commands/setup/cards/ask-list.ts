import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { orderLike } from "./order-like.ts";

interface ListQuestion<Id extends string> {
  readonly message: string;
  readonly names: Readonly<Record<Id, string>>;
  /** Named, but not asked about. */
  readonly required: readonly Id[];
  readonly optional: readonly Id[];
  readonly current: readonly Id[];
  /** Tells where something new goes. */
  readonly usualOrder: readonly Id[];
}

/** A list of the settings: what is on the card, in its order. */
export async function askList<Id extends string>(
  { message, names, required, optional, current, usualOrder }: ListQuestion<Id>,
  terminal: Terminal,
): Promise<Result<Id[], CliError>> {
  const always = required.map((id) => names[id]).join(", ");
  const picked = await terminal.selectMany(
    `${message} Always there: ${always}`,
    optional.map((id) => ({ value: id, label: names[id] })),
    optional.filter((id) => current.includes(id)),
    { allowEmpty: true },
  );
  if (!picked.ok) {
    return picked;
  }
  const chosen = [...required, ...optional.filter((id) => picked.value.includes(id))];
  return ok(orderLike(chosen, current, usualOrder));
}
