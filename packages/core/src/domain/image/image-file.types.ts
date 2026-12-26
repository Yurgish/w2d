export interface ImageFile {
  readonly data: Uint8Array;
  /** Without a dot, e.g. `png`. */
  readonly extension: string;
}
