/** The part of `AsyncEntry` from `@napi-rs/keyring` that the store uses. */
export interface KeyringEntry {
  getPassword(): Promise<string | null>;
  setPassword(password: string): Promise<void>;
  deletePassword(): Promise<boolean>;
}
