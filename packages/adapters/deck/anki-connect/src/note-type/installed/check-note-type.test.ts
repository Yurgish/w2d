import { describe, expect, it } from "vitest";
import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import type { NoteType } from "#note-type/note-type.types.ts";
import { signNoteType } from "#note-type/sign-note-type.ts";
import { fakeNoteTypes } from "#testing/fake-note-types.ts";
import { checkNoteType } from "./check-note-type.ts";

const wanted = createNoteType(PRESETS.intermediate, "de");
const signed = signNoteType(wanted);

async function stateOf(installed?: NoteType) {
  const { fetch } = fakeNoteTypes(installed);
  const checked = await checkNoteType({}, wanted, { fetch });
  return checked.ok ? checked.value.state : checked.error.code;
}

describe("checkNoteType", () => {
  it("knows a note type that is not in Anki yet", async () => {
    expect(await stateOf()).toBe("missing");
  });

  it("knows the look that the program would make now", async () => {
    expect(await stateOf(signed)).toBe("current");
    expect(await stateOf({ ...signed, css: `${signed.css.replaceAll("\n", "\r\n")}\r\n` })).toBe(
      "current",
    );
  });

  it("knows an older look that nobody touched", async () => {
    expect(await stateOf(signNoteType(createNoteType(PRESETS.minimal, "de")))).toBe("outdated");
  });

  it.each([
    ["the styles", { ...signed, css: signed.css.replace("20px", "30px") }],
    ["the signature", { ...signed, css: wanted.css }],
    ["the end of the styles", { ...signed, css: `${signed.css}\n.card { color: red; }` }],
    [
      "a side of a card",
      {
        ...signed,
        templates: signed.templates.map((card) => ({ ...card, back: `${card.back}!` })),
      },
    ],
    [
      "the name of a card",
      { ...signed, templates: signed.templates.map((card) => ({ ...card, name: "Mine" })) },
    ],
  ])("notices that the user edited %s", async (_, edited) => {
    expect(await stateOf(edited)).toBe("edited");
  });

  it("does not mind a card that the user added", async () => {
    const mine = { name: "Mine", front: "{{Word}}", back: "{{Notes}}" };

    expect(await stateOf({ ...signed, templates: [mine, ...signed.templates] })).toBe("current");
  });

  it("knows the look of a newer program, also when it was edited", async () => {
    const css = signed.css.replace(/w2d:\d+:/u, "w2d:999:");

    expect(await stateOf({ ...signed, css })).toBe("newer");
  });

  it("changes nothing, and says when Anki is closed", async () => {
    const { fetch, actions, state } = fakeNoteTypes(signed);
    await checkNoteType({}, wanted, { fetch });
    expect(actions.toSorted()).toEqual(["modelNames", "modelStyling", "modelTemplates"]);

    state.breakAt = "modelNames";
    expect(await checkNoteType({}, wanted, { fetch })).toMatchObject({
      error: { code: "unavailable" },
    });
  });
});
