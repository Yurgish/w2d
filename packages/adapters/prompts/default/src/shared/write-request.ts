/** After a wrong answer, also says what was wrong. */
export function writeRequest(request: object, problem: string | undefined): string {
  const text = JSON.stringify(request, null, 2);
  return problem === undefined
    ? text
    : `${text}\n\nYour previous answer was rejected:\n${problem}\nAnswer again and fix this.`;
}
