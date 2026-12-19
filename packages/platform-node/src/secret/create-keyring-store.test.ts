import { describe, expect, it } from "vitest";
import { createKeyringStore } from "./create-keyring-store.ts";
import type { KeyringEntry } from "./keyring-entry.types.ts";

class StoreError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

function memoryEntries(): (name: string) => KeyringEntry {
  const saved = new Map<string, string>();
  return (name) => ({
    getPassword: async () => saved.get(name) ?? null,
    setPassword: async (password) => {
      saved.set(name, password);
    },
    deletePassword: async () => saved.delete(name),
  });
}

function failingEntry(error: Error): () => KeyringEntry {
  const fail = async (): Promise<never> => {
    throw error;
  };
  return () => ({ getPassword: fail, setPassword: fail, deletePassword: fail });
}

describe("createKeyringStore", () => {
  it("saves, reads, and deletes a secret by its name", async () => {
    const store = createKeyringStore(memoryEntries());

    expect(await store.set("llm:https://a", "key-a")).toEqual({ ok: true, value: undefined });
    expect(await store.get("llm:https://a")).toEqual({ ok: true, value: "key-a" });
    expect(await store.get("llm:https://b")).toEqual({ ok: true, value: null });

    await store.delete("llm:https://a");
    expect(await store.get("llm:https://a")).toEqual({ ok: true, value: null });
  });

  it("succeeds when there is nothing to delete", async () => {
    const store = createKeyringStore(memoryEntries());
    expect(await store.delete("missing")).toEqual({ ok: true, value: undefined });
  });

  it("reports a missing store as unavailable", async () => {
    const store = createKeyringStore(() => {
      throw new Error("Secret Service is not running");
    });
    expect(await store.get("name")).toMatchObject({ error: { code: "unavailable" } });
  });

  it("reports a locked store as unavailable and other errors as failed", async () => {
    const locked = createKeyringStore(failingEntry(new StoreError("Locked", "NoStorageAccess")));
    const broken = createKeyringStore(failingEntry(new StoreError("Too long", "TooLong")));

    expect(await locked.get("name")).toMatchObject({ error: { code: "unavailable" } });
    expect(await broken.get("name")).toMatchObject({ error: { code: "failed" } });
  });

  it("never repeats the secret in an error", async () => {
    const store = createKeyringStore(
      failingEntry(new StoreError("Rejected value secret-123", "Invalid")),
    );
    const result = await store.set("name", "secret-123");
    expect(JSON.stringify(result)).not.toContain("secret-123");
  });
});
