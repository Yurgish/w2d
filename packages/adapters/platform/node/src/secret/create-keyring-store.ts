import { AsyncEntry } from "@napi-rs/keyring";
import type { Result, SecretError, SecretStore } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { KeyringEntry } from "./keyring-entry.types.ts";

const SERVICE = "w2d";
const UNAVAILABLE_CODES = new Set(["NoStorageAccess", "PlatformFailure"]);

/** Windows Credential Manager, macOS Keychain, or Secret Service on Linux. */
export function createKeyringStore(open: (name: string) => KeyringEntry = openEntry): SecretStore {
  async function attempt<T>(
    name: string,
    action: (entry: KeyringEntry) => Promise<T>,
    secret?: string,
  ): Promise<Result<T, SecretError>> {
    let entry: KeyringEntry;
    try {
      entry = open(name);
    } catch (error) {
      return err({ code: "unavailable", message: describe(error, secret) });
    }
    try {
      return ok(await action(entry));
    } catch (error) {
      const code = errorCode(error);
      return err({
        code: code !== undefined && UNAVAILABLE_CODES.has(code) ? "unavailable" : "failed",
        message: describe(error, secret),
      });
    }
  }

  return {
    get: (name) => attempt(name, (entry) => entry.getPassword()),
    set: (name, value) =>
      attempt(
        name,
        async (entry) => {
          await entry.setPassword(value);
          return undefined;
        },
        value,
      ),
    delete: (name) =>
      attempt(name, async (entry) => {
        await entry.deletePassword();
        return undefined;
      }),
  };
}

function openEntry(name: string): KeyringEntry {
  // The other store on Linux, keyutils, forgets everything on reboot.
  return new AsyncEntry(SERVICE, name, { linux: { store: "secret-service" } });
}

function errorCode(error: unknown): string | undefined {
  return error instanceof Error && "code" in error && typeof error.code === "string"
    ? error.code
    : undefined;
}

function describe(error: unknown, secret: string | undefined): string {
  const message = error instanceof Error ? error.message : String(error);
  return secret ? message.replaceAll(secret, "***") : message;
}
