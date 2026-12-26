export interface Checksum {
  readonly algorithm: "sha256" | "sha512";
  /** In hex, as GitHub gives it, or in base64, as npm gives it. */
  readonly digest: string;
  readonly encoding: "hex" | "base64";
}

export interface DownloadError {
  readonly code: "unavailable" | "corrupted" | "unsafe";
  readonly message: string;
}

/** Path inside the archive, with `/`, and the content. */
export interface ArchiveFile {
  readonly path: string;
  readonly data: Uint8Array;
}
