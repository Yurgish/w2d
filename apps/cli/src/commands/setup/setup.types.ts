import type { AnkiSetupDeps } from "./anki/anki-setup.types.ts";
import type { PiperDeps } from "./piper/piper.types.ts";
import type { ProviderDeps } from "./provider/provider.types.ts";

export interface SetupDeps extends ProviderDeps, AnkiSetupDeps {
  readonly piper: PiperDeps;
}
