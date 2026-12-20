export interface LlmPace {
  /** Without it, requests are sent as soon as they come. */
  readonly requestsPerMinute?: number | undefined;
  /** How long to wait after a refusal if the provider does not say. */
  readonly pauseSeconds: number;
  /** How many pauses in a row may not help before the request fails. */
  readonly maxPauses: number;
}

export interface PaceDeps {
  readonly wait: (ms: number) => Promise<void>;
  /** The provider refused, so nothing is sent for `ms`. By default the same as `wait`. */
  readonly pause?: (ms: number) => Promise<void>;
  readonly now?: () => number;
}
