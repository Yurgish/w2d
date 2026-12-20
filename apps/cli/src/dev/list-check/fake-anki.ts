import { z } from "zod";
import { startServer } from "./start-server.ts";

const Fields = z.record(z.string(), z.string());
const Request = z.object({
  action: z.string(),
  params: z
    .object({
      modelName: z.string().optional(),
      inOrderFields: z.array(z.string()).optional(),
      query: z.string().optional(),
      notes: z.array(z.number()).optional(),
      note: z
        .object({
          fields: Fields,
          tags: z.array(z.string()),
          options: z.object({ allowDuplicate: z.boolean() }),
        })
        .optional(),
    })
    .default({}),
});
type Request = z.infer<typeof Request>;
type Result = readonly (string | number | object)[] | number | null;

/** Anki wraps each value when it shows a note. */
const Shown = z.string().transform((value) => ({ value }));

/** Enough of AnkiConnect to add words. `open` is false while Anki is closed. */
export async function startFakeAnki() {
  const models = new Map<string, readonly string[]>();
  const notes: { readonly fields: Record<string, string>; readonly tags: string[] }[] = [];
  const state = { open: true, requests: 0, onNote: (_count: number) => {} };
  const wordOf = (fields: Record<string, string>) => fields.Word ?? "";

  function answer({ action, params }: Request): Result {
    const { modelName = "", note, query = "" } = params;
    switch (action) {
      case "modelNames":
        return [...models.keys()];
      case "modelFieldNames":
        return models.get(modelName) ?? [];
      case "createModel":
        if (models.has(modelName)) {
          throw new Error("Model name already exists");
        }
        models.set(modelName, params.inOrderFields ?? []);
        return null;
      case "createDeck":
        return 1;
      case "addNote": {
        if (!note) {
          throw new Error("There is no note");
        }
        const isKnown = notes.some(({ fields }) => wordOf(fields) === wordOf(note.fields));
        if (isKnown && !note.options.allowDuplicate) {
          throw new Error("cannot create note because it is a duplicate");
        }
        notes.push(note);
        state.onNote(notes.length);
        return notes.length;
      }
      case "findNotes":
        return notes.flatMap(({ fields }, index) =>
          query.includes(`Word:"${wordOf(fields)}"`) ? [index + 1] : [],
        );
      case "notesInfo":
        return notes.flatMap(({ fields, tags }, index) =>
          params.notes?.includes(index + 1)
            ? [{ noteId: index + 1, tags, fields: z.record(z.string(), Shown).parse(fields) }]
            : [],
        );
      default:
        throw new Error(`The fake Anki does not know "${action}"`);
    }
  }

  const server = await startServer(async (body, _request, response) => {
    state.requests++;
    if (!state.open) {
      response.destroy();
      return;
    }
    let reply: { result: Result; error: string | null };
    try {
      reply = { result: answer(Request.parse(JSON.parse(body))), error: null };
    } catch (error) {
      reply = { result: null, error: String(error) };
    }
    response.end(JSON.stringify(reply));
  });
  return { ...server, state, words: () => notes.map(({ fields }) => wordOf(fields)) };
}
