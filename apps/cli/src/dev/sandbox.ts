import { fileURLToPath } from "node:url";

/** The only deck that development commands may delete. */
export const TEST_DECK = "w2d-test";

const FOLDER = fileURLToPath(new URL("../../../../.sandbox", import.meta.url));

/** Keeps the settings inside the repo and the notes in the test deck. */
export const SANDBOX_ENV = {
  APPDATA: FOLDER,
  XDG_CONFIG_HOME: FOLDER,
  W2D_ANKI_DECK: TEST_DECK,
} as const;
