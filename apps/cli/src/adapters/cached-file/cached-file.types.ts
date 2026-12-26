export interface CachedFile {
  readonly name: string;
  readonly url: string;
  /** In base64. */
  readonly sha256: string;
}
