import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPreview } from "@w2d/deck-anki-connect";
import { readCardStyles } from "#adapters/card-styles/read-card-styles.ts";
import type { openPage } from "#adapters/terminal/open-page.ts";
import type { CardsDeps } from "#commands/setup/cards/cards-setup.types.ts";
import type { Environment } from "#composition/environment/environment.types.ts";

export function createShowPreview(
  language: string,
  { cardStylesPath, platform }: Environment,
  open: typeof openPage,
): CardsDeps["showPreview"] {
  return async (custom) => {
    const styles = await readCardStyles(cardStylesPath);
    const page = createPreview(language, { styles, custom });
    const path = join(await mkdtemp(join(tmpdir(), "w2d-cards-")), "preview.html");
    await writeFile(path, page);
    open(path, platform);
    return path;
  };
}
