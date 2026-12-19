/** Tied to the address, so a key never goes to a server it was not given for. */
export function apiKeySecretName(baseUrl: string): string {
  return `llm:${baseUrl}`;
}
