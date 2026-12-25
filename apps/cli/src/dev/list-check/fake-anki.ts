import { writeFileSync } from "node:fs";
import { z } from "zod";
import { startServer } from "./start-server.ts";

const Fields = z.record(z.string(), z.string());
const Sides = z.record(z.string(), z.object({ Front: z.string(), Back: z.string() }));
const Request = z.object({
  action: z.string(),
  params: z
    .object({
      modelName: z.string().optional(),
      css: z.string().optional(),
      cardTemplates: z
        .array(z.object({ Name: z.string(), Front: z.string(), Back: z.string() }))
        .optional(),
      model: z
        .object({ name: z.string(), templates: Sides.optional(), css: z.string().optional() })
        .optional(),
      inOrderFields: z.array(z.string()).optional(),
      query: z.string().optional(),
      notes: z.array(z.number()).optional(),
      path: z.string().optional(),
      note: z
        .object({
          id: z.number().optional(),
          deckName: z.string().default(""),
          modelName: z.string().default(""),
          fields: Fields,
          tags: z.array(z.string()).default([]),
          options: z.object({ allowDuplicate: z.boolean() }).default({ allowDuplicate: false }),
        })
        .optional(),
    })
    .default({}),
});
type Request = z.infer<typeof Request>;
type Result = readonly (string | number | object)[] | object | number | boolean | null;

/** Anki wraps each value when it shows a note. */
const Shown = z.string().transform((value) => ({ value }));

export interface FakeNote {
  readonly deckName: string;
  readonly modelName: string;
  readonly fields: Record<string, string>;
  readonly tags: string[];
  isDeleted?: boolean;
}

export interface Model {
  readonly fields: readonly string[];
  templates: z.infer<typeof Sides>;
  css: string;
}

/** A search for a word looks at the word only, any other one at the deck and the note type. */
function isFound({ deckName, modelName, fields }: FakeNote, query: string): boolean {
  return query.includes('Word:"')
    ? query.includes(`Word:"${fields.Word ?? ""}"`)
    : query.startsWith(`deck:"${deckName}"`) && query.includes(`note:"${modelName}"`);
}

/** Enough of AnkiConnect to add words, to change their look, and to update notes. `open` is false while Anki is closed. */
export async function startFakeAnki() {
  const models = new Map<string, Model>();
  const notes: FakeNote[] = [];
  const state = {
    open: true,
    requests: 0,
    actions: [] as string[],
    /** False if Anki answers that it did not save a copy of the deck. */
    exports: true,
    onNote: (_count: number) => {},
    onUpdate: () => {},
  };
  const wordOf = (fields: Record<string, string>) => fields.Word ?? "";

  function find(name = ""): Model {
    const model = models.get(name);
    if (!model) {
      throw new Error(`model was not found: ${name}`);
    }
    return model;
  }

  function answer({ action, params }: Request): Result {
    const { modelName = "", note, query = "" } = params;
    switch (action) {
      case "modelNames":
        return [...models.keys()];
      case "modelFieldNames":
        return find(modelName).fields;
      case "createModel":
        if (models.has(modelName)) {
          throw new Error("Model name already exists");
        }
        models.set(modelName, {
          fields: params.inOrderFields ?? [],
          css: params.css ?? "",
          templates: Object.fromEntries(
            (params.cardTemplates ?? []).map(({ Name, ...sides }) => [Name, sides]),
          ),
        });
        return null;
      case "modelTemplates":
        return find(modelName).templates;
      case "modelStyling":
        return { css: find(modelName).css };
      case "updateModelTemplates":
        Object.assign(find(params.model?.name).templates, params.model?.templates);
        return null;
      case "updateModelStyling":
        find(params.model?.name).css = params.model?.css ?? "";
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
        return notes.flatMap((saved, index) =>
          !saved.isDeleted && isFound(saved, query) ? [index + 1] : [],
        );
      case "notesInfo":
        return notes.flatMap(({ fields, tags, isDeleted }, index) => {
          if (!params.notes?.includes(index + 1)) {
            return [];
          }
          return isDeleted
            ? {}
            : {
                noteId: index + 1,
                tags,
                fields: z.record(z.string(), Shown).parse(fields),
                cards: [index + 1001],
              };
        });
      case "updateNoteFields":
        Object.assign(notes[(note?.id ?? 0) - 1]?.fields ?? {}, note?.fields);
        state.onUpdate();
        return null;
      case "exportPackage":
        if (state.exports) {
          writeFileSync(params.path ?? "", "a deck");
        }
        return state.exports;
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
      const request = Request.parse(JSON.parse(body));
      state.actions.push(request.action);
      reply = { result: answer(request), error: null };
    } catch (error) {
      reply = { result: null, error: String(error) };
    }
    response.end(JSON.stringify(reply));
  });

  function findNote(word: string): FakeNote {
    const found = notes.find(({ fields }) => wordOf(fields) === word);
    if (!found) {
      throw new Error(`There is no note "${word}"`);
    }
    return found;
  }

  return {
    ...server,
    state,
    models,
    words: () => notes.map(({ fields }) => wordOf(fields)),
    /** Change its fields to edit it. */
    note: findNote,
    deleteNote(word: string) {
      findNote(word).isDeleted = true;
    },
  };
}
