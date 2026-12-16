export interface HeteronymResult {
  readonly lemma: string;
  readonly calls: number;
  readonly problems: readonly string[];
}
