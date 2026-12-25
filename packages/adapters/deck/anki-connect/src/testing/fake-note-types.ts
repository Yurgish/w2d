import { z } from "zod";
import type { CardLook, NoteType } from "#note-type/note-type.types.ts";

const Sides = z.record(z.string(), z.object({ Front: z.string(), Back: z.string() }));
const Call = z.object({
  action: z.string(),
  params: z.object({
    modelName: z.string().optional(),
    model: z.object({ templates: Sides.optional(), css: z.string().optional() }).optional(),
  }),
});

/** For tests: note types of Anki in memory. `breakAt` is the action that gets no answer. */
export function fakeNoteTypes(installed?: NoteType) {
  const state = { look: installed as CardLook | undefined, breakAt: "" };
  const actions: string[] = [];

  const reply = ({ action, params }: z.infer<typeof Call>): object | null => {
    const { look } = state;
    if (action === "modelNames") {
      return look && installed ? ["Basic", installed.name] : ["Basic"];
    }
    if (!look) {
      throw new Error("model was not found");
    }
    const templates = params.model?.templates;
    switch (action) {
      case "modelTemplates":
        return Object.fromEntries(
          look.templates.map(({ name, front, back }) => [name, { Front: front, Back: back }]),
        );
      case "modelStyling":
        return { css: look.css };
      case "updateModelTemplates":
        // Like AnkiConnect: a template with an unknown name is ignored.
        state.look = {
          ...look,
          templates: look.templates.map((old) => {
            const sides = templates?.[old.name];
            return sides ? { name: old.name, front: sides.Front, back: sides.Back } : old;
          }),
        };
        return null;
      case "updateModelStyling":
        state.look = { ...look, css: params.model?.css ?? look.css };
        return null;
      default:
        throw new Error(`Unexpected ${action}`);
    }
  };

  const fetch: typeof globalThis.fetch = async (_url, init) => {
    const call = Call.parse(JSON.parse(String(init?.body)));
    actions.push(call.action);
    if (call.action === state.breakAt) {
      throw new TypeError("fetch failed");
    }
    return Response.json({ result: reply(call), error: null });
  };
  return { state, actions, fetch };
}
