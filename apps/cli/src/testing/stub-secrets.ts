import type { SecretError, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";

/** For tests: keeps secrets in memory, or fails every call with `failure`. */
export function stubSecrets(saved: Record<string, string> = {}, failure?: SecretError) {
  const secrets = new Map(Object.entries(saved));
  const store: SecretStore = {
    get: async (name) => (failure ? err(failure) : ok(secrets.get(name) ?? null)),
    set: async (name, value) => {
      if (failure) {
        return err(failure);
      }
      secrets.set(name, value);
      return ok(undefined);
    },
    delete: async (name) => {
      if (failure) {
        return err(failure);
      }
      secrets.delete(name);
      return ok(undefined);
    },
  };
  return { store, secrets };
}
