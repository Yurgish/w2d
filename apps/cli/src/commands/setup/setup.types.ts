import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import type { ProviderDeps } from "./provider/provider.types.ts";

export interface SetupDeps extends ProviderDeps {
  /** `undefined` if Anki answers. */
  readonly findAnkiProblem: (anki: Config["anki"]) => Promise<Diagnosis | undefined>;
  readonly openPage: (url: string) => void;
}
