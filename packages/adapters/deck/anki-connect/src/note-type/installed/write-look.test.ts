import { describe, expect, it } from "vitest";
import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import { signNoteType } from "#note-type/sign-note-type.ts";
import { fakeNoteTypes } from "#testing/fake-note-types.ts";
import { checkNoteType } from "./check-note-type.ts";
import { writeLook } from "./write-look.ts";

const wanted = createNoteType(PRESETS.advanced, "de");
const old = signNoteType(createNoteType(PRESETS.minimal, "de"));
const mine = { name: "Mine", front: "{{Word}}", back: "{{Notes}}" };

describe("writeLook", () => {
  it("brings the look up to date and keeps the card that the user added", async () => {
    const { fetch, state } = fakeNoteTypes({ ...old, templates: [...old.templates, mine] });

    expect(await writeLook({}, wanted.name, signNoteType(wanted), { fetch })).toEqual({
      ok: true,
      value: undefined,
    });
    expect(await checkNoteType({}, wanted, { fetch })).toMatchObject({
      value: { state: "current" },
    });
    expect(state.look?.templates).toContainEqual(mine);
  });

  it("leaves a look that counts as edited when the connection breaks in the middle", async () => {
    const { fetch, state } = fakeNoteTypes(old);
    state.breakAt = "updateModelStyling";

    expect(await writeLook({}, wanted.name, signNoteType(wanted), { fetch })).toMatchObject({
      error: { code: "unavailable" },
    });
    expect(await checkNoteType({}, wanted, { fetch })).toMatchObject({
      value: { state: "edited" },
    });
  });

  it("does not call it done when Anki has no such card any more", async () => {
    const [first, ...rest] = old.templates;
    const renamed = first ? [{ ...first, name: "Mine" }, ...rest] : rest;
    const { fetch } = fakeNoteTypes({ ...old, templates: renamed });

    expect(await writeLook({}, wanted.name, signNoteType(wanted), { fetch })).toMatchObject({
      error: { code: "rejected" },
    });
  });
});
