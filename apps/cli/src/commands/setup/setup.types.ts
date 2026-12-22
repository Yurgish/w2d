import type { AnkiSetupDeps } from "./anki/anki-setup.types.ts";
import type { ProviderDeps } from "./provider/provider.types.ts";

export interface SetupDeps extends ProviderDeps, AnkiSetupDeps {}
