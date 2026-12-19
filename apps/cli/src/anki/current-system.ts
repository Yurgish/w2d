import { homedir } from "node:os";
import type { AnkiSystem } from "@w2d/deck-anki-connect";

export function currentSystem(): AnkiSystem {
  return { platform: process.platform, home: homedir(), env: process.env };
}
