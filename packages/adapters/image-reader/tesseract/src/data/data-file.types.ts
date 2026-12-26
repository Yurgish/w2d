import type { Result } from "@w2d/core";

/** Too big to be in the program, so the client gets it the first time it is needed. */
export interface DataFile {
  /** Unique among all data files, so it can be the name in a cache. */
  readonly name: string;
  readonly url: string;
  /** In base64. */
  readonly sha256: string;
}

/** Gives the content only if its checksum is right. */
export type LoadDataFile = (
  file: DataFile,
) => Promise<Result<Uint8Array, { readonly message: string }>>;
