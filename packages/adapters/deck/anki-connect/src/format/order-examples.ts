import type { StoredExample, StoredSense } from "#senses/sense-data.schema.ts";

/** The first example of every sense goes before the second ones, so each meaning is shown. */
export function orderExamples(senses: readonly StoredSense[], limit: number): StoredExample[] {
  const longest = Math.max(0, ...senses.map((sense) => sense.examples.length));
  return Array.from({ length: longest }, (_, index) =>
    senses.flatMap((sense) => sense.examples[index] ?? []),
  )
    .flat()
    .slice(0, limit);
}
