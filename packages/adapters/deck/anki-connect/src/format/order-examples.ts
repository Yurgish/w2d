import type { Sense } from "@w2d/core";

type Example = Sense["examples"][number];

/** The first example of every sense goes before the second ones, so each meaning is shown. */
export function orderExamples(senses: readonly Sense[], limit: number): Example[] {
  const longest = Math.max(0, ...senses.map((sense) => sense.examples.length));
  return Array.from({ length: longest }, (_, index) =>
    senses.flatMap((sense) => sense.examples[index] ?? []),
  )
    .flat()
    .slice(0, limit);
}
