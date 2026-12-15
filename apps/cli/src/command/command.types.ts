import type { ProviderOverrides } from "../provider/choose-provider.types.ts";

export interface AddFlags extends ProviderOverrides {
  readonly context?: string;
}
