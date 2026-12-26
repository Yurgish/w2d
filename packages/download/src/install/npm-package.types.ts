export interface NpmPackage {
  readonly name: string;
  readonly version: string;
  /** In base64, from `npm view <package>@<version> dist.integrity`. */
  readonly sha512: string;
}
