import { z } from "zod";
import { listProblems } from "#shared/list-problems.ts";
import { SENSE_PARTS } from "./sense-parts.ts";

/** The parts of each meaning, in the order they are on the card. */
export const SensePartList = z
  .array(z.enum(SENSE_PARTS.map(({ id }) => id)))
  .readonly()
  .superRefine((ids, ctx) => {
    const listed = new Set<string>(ids);
    const items = SENSE_PARTS.map(({ id, required = false, needs }) => ({
      id,
      required,
      refusal: needs && !listed.has(needs) ? `needs "${needs}"` : undefined,
    }));
    for (const message of listProblems("senses", ids, items)) {
      ctx.addIssue({ code: "custom", message });
    }
  });
