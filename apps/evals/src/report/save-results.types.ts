/** What the answers depend on. */
export interface RunInfo {
  readonly model: string;
  readonly prompt: string;
  readonly cases: string;
}
