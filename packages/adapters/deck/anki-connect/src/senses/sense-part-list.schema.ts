import { z } from "zod";
import { listProblems } from "#shared/list-problems.ts";
import type { SensePart } from "./sense-part.types.ts";
import { SENSE_PARTS } from "./sense-parts.ts";

const PARTS: readonly SensePart[] = SENSE_PARTS;

/** The parts of each meaning, in the order they are on the card. */
export const SensePartList = z
  .array(z.enum(SENSE_PARTS.map(({ id }) => id)))
  .superRefine((ids, ctx) => {
    const listed = new Set<string>(ids);
    const items = PARTS.map(({ id, required = false, inside }) => ({
      id,
      required,
      refusal: inside && !listed.has(inside) ? `needs "${inside}"` : undefined,
    }));
    for (const message of listProblems("senses", ids, items)) {
      ctx.addIssue({ code: "custom", message });
    }
  });
