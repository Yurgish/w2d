import { fnv1a } from "#shared/fnv1a.ts";

/** Shows later which fields the user has changed. In NFC, because Anki stores text so. */
export function hashFields(fields: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fields).map(([name, html]) => [
      name,
      fnv1a(new TextEncoder().encode(html.normalize("NFC"))),
    ]),
  );
}
