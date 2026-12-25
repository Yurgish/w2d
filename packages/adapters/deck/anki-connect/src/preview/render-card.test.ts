import { describe, expect, it } from "vitest";
import { renderCard } from "./render-card.ts";

function render(front: string, fields: Record<string, string> = {}, back = "") {
  return renderCard({ name: "Forward", front, back }, fields);
}

describe("renderCard", () => {
  it("puts the fields of the note into the template", () => {
    expect(render("<b>{{Word}}</b> {{Forms}}", { Word: "das Haus" }).front).toBe(
      "<b>das Haus</b> ",
    );
  });

  it("shows a condition only when the field is filled", () => {
    const template = "{{#Forms}}yes{{/Forms}}{{^Forms}}no{{/Forms}}";

    expect(render(template, { Forms: "x" }).front).toBe("yes");
    expect(render(template, { Forms: "" }).front).toBe("no");
    expect(render(template, { Forms: " \n" }).front).toBe("no");
  });

  it("reads conditions inside conditions", () => {
    const template = "{{#AddReverse}}a{{#Forms}}b{{Forms}}{{/Forms}}c{{/AddReverse}}";

    expect(render(template, { AddReverse: "y", Forms: "1" }).front).toBe("ab1c");
    expect(render(template, { AddReverse: "y" }).front).toBe("ac");
    expect(render(template, { Forms: "1" }).front).toBe("");
  });

  it("repeats the question on the answer", () => {
    expect(render("{{Word}}?", { Word: "Haus" }, "{{FrontSide}} {{Forms}}").back).toBe("Haus? ");
  });

  it("does not read the text of a field as a template", () => {
    expect(render("{{Word}}", { Word: "{{Forms}} $& $1", Forms: "x" }).front).toBe(
      "{{Forms}} $& $1",
    );
  });
});
