import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";

export interface AudioRequest {
  /** In the order they are asked; without them and `off`, the user chooses. */
  readonly sources: readonly SourceName[];
  readonly off: boolean;
}
