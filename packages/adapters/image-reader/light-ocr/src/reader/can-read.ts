import { primaryLanguage } from "@w2d/core";
import { enginePackages } from "#engine/engine-packages.ts";

/**
 * The model has all letters of these languages. It knows about 50, but its dictionary
 * (`rec/dictionary.json`) has no Cyrillic or Korean, and in Greek no letters with an accent.
 */
const LANGUAGES: ReadonlySet<string> = new Set(
  "en de es fr it pt pl nl cs sv da fi hu ro sk tr no nb ja zh".split(" "),
);

/** What PNG and JPEG files start with, in hex. */
const FORMAT = /^(?:89504e47|ffd8ff)/u;

/** `system` is e.g. `win32-x64` or `linux-x64-musl`. */
export function canRead(image: Uint8Array, language: string, system: string): boolean {
  return (
    enginePackages(system) !== undefined &&
    LANGUAGES.has(primaryLanguage(language)) &&
    FORMAT.test(Buffer.from(image.subarray(0, 4)).toString("hex"))
  );
}
