import type { ProviderDeps } from "./provider.types.ts";

type KeyCheck =
  | {
      readonly isRejected: false;
      /** `undefined` if the provider could not be asked: the key is taken as it is. */
      readonly models: readonly string[] | undefined;
    }
  | { readonly isRejected: true; readonly reason: string };

export async function checkKey(
  apiKey: string,
  baseUrl: string,
  { terminal, listModels }: ProviderDeps,
): Promise<KeyCheck> {
  const models = await terminal.withProgress("Checking the key", () =>
    listModels(baseUrl, { apiKey }),
  );
  if (models.ok) {
    return { isRejected: false, models: models.value };
  }
  if (models.error.code === "unauthorized") {
    return { isRejected: true, reason: models.error.message };
  }
  terminal.warn(
    `Could not check the key: ${models.error.message}\nCheck your internet connection. Setup goes on with the key as it is`,
  );
  return { isRejected: false, models: undefined };
}
