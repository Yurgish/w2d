import type { ImageFile, Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { toCardImage } from "#adapters/image-file/to-card-image.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";

const YES = "yes";

/** `wanted` is the answer from the command, if it has one. */
export async function askCardImage(
  data: Uint8Array,
  wanted: boolean | undefined,
  terminal: Pick<Terminal, "select" | "warn">,
): Promise<Result<ImageFile | undefined, CliError>> {
  if (wanted === false) {
    return ok(undefined);
  }
  const image = toCardImage(data);
  if (!image.ok) {
    terminal.warn(
      image.error === "too_big"
        ? "The picture is bigger than 5 MB, so it does not go on the card"
        : "Anki cannot show a picture in this format, so it does not go on the card",
    );
    return ok(undefined);
  }
  if (wanted) {
    return image;
  }
  // Not `confirm`: there "no" would cancel the word too.
  const choice = await terminal.select("Put the picture on the card?", [
    { value: YES, label: "Yes, it is shown with the answer" },
    { value: "no", label: "No, only the sentence" },
  ]);
  if (!choice.ok) {
    return choice;
  }
  return choice.value === YES ? image : ok(undefined);
}
