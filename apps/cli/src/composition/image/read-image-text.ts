import type { ImageReaderError, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { createTesseractReader } from "@w2d/image-reader-tesseract";
import { loadCachedFile } from "#adapters/cached-file/load-cached-file.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { loadOrCreateConfig } from "#composition/config/load-or-create-config.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";

/** The text of a picture in the language the user learns. The first one downloads what the reader needs. */
export async function readImageText(
  image: Uint8Array,
  environment: Environment,
  terminal: Terminal,
): Promise<Result<string, CliError>> {
  const config = await loadOrCreateConfig(environment, terminal);
  if (!config.ok) {
    return config;
  }
  const language = config.value.profile.learningLang;
  const reader = createTesseractReader((file) =>
    loadCachedFile(environment.imageReaderFolder, file, fetch),
  );
  const text = await terminal.withProgress(
    "Reading the picture (the first time it downloads about 6 MB)",
    () => reader.readText(image, language),
  );
  if (!text.ok) {
    return err(toCliError(text.error, language));
  }
  return text.value === "" ? err({ code: "image_without_text" }) : ok(text.value);
}

function toCliError({ code, message }: ImageReaderError, language: string): CliError {
  switch (code) {
    case "unsupported_language":
      return { code: "image_language_unsupported", language };
    case "not_an_image":
      return { code: "image_format_unknown" };
    case "unavailable":
      return { code: "image_reader_failed", detail: message };
  }
}
