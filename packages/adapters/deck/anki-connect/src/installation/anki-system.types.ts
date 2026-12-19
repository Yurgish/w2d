/** What a client knows about the computer; this package also runs in the browser. */
export interface AnkiSystem {
  /** As in Node: `win32`, `darwin`, `linux`. */
  readonly platform: string;
  readonly home: string;
  readonly env: Readonly<Record<string, string | undefined>>;
}
