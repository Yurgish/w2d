import { z } from "zod";
import { listProblems } from "#shared/list-problems.ts";
import { SENSE_PARTS } from "./sense-parts.ts";

/** The parts of each meaning that one tap opens. */
export const FoldedPartList = z
  .array(z.enum(SENSE_PARTS.map(({ id }) => id)))
  .readonly()
  .superRefine((ids, ctx) => {
    const items = SENSE_PARTS.map(({ id, foldedClass }) => ({
      id,
      required: false,
      refusal: foldedClass ? undefined : "cannot be folded",
    }));
    for (const message of listProblems("folded", ids, items)) {
      ctx.addIssue({ code: "custom", message });
    }
  });
