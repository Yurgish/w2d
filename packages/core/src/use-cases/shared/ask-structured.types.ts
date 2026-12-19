/** The AI answered with JSON of a wrong shape. */
export interface WrongAnswer {
  readonly code: "wrong_answer";
  readonly message: string;
}
