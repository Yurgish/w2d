export interface AnkiHelp {
  /** What is wrong and what to do, ready to show. */
  readonly message: string;
  /** A web page that helps to fix it. */
  readonly page?: string;
}
