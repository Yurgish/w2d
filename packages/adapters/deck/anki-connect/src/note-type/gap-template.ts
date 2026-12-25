import { renderBlocks } from "#card-blocks/render-blocks.ts";
import { buildTemplate } from "./build-template.ts";

export const GAP = { id: "gap", templateName: "Gap", enabledBy: "AddGap" } as const;

/**
 * A sentence without the word. Nothing fills its fields yet, so there are no such cards, but
 * adding a template later would force a full AnkiWeb sync.
 */
export const GAP_TEMPLATE = buildTemplate(GAP, {
  question:
    '{{#ExampleMasked}}<div class="block-gap" dir="auto">{{ExampleMasked}}</div>{{/ExampleMasked}}',
  answer: renderBlocks(["word", "senses"]),
});
