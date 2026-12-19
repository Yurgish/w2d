import type { AddInput } from "#add/add-word.types.ts";
import type { Config } from "#config/config.schema.ts";
import type { ProviderOverrides } from "#provider/choose-provider.types.ts";

export interface AddFlags extends ProviderOverrides {
  readonly context?: readonly string[];
}

export interface PreparedAdd {
  readonly add: AddInput;
  readonly config: Config;
}
