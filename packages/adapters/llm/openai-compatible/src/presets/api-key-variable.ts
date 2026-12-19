import type { ProviderId } from "./provider-id.schema.ts";

/** The environment variable with the key: it wins over a saved one. */
export function apiKeyVariable(provider: ProviderId): string {
  return `W2D_${provider.toUpperCase()}_API_KEY`;
}
