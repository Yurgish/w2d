import type { CardTemplate } from "#note-type/note-type.types.ts";

type Fields = Readonly<Record<string, string>>;

/** What Anki makes of a template and a note, for the parts of its language that we use. */
export function renderCard(
  { front, back }: CardTemplate,
  fields: Fields,
): { front: string; back: string } {
  const question = render(front, fields);
  return { front: question, back: render(back, { ...fields, FrontSide: question }) };
}

function render(template: string, fields: Fields): string {
  return resolveConditions(template, fields).replaceAll(
    /\{\{(\w+)\}\}/gu,
    (_, name: string) => fields[name] ?? "",
  );
}

function resolveConditions(template: string, fields: Fields): string {
  return template.replaceAll(
    /\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/gu,
    (_, kind: string, name: string, content: string) => {
      const isFilled = (fields[name] ?? "").trim() !== "";
      return isFilled === (kind === "#") ? resolveConditions(content, fields) : "";
    },
  );
}
