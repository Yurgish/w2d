export function hasModel(models: readonly string[], name: string): boolean {
  return models.some((listed) => isSameModel(listed, name));
}

/** Ollama lists `gemma3:latest` for `gemma3`. */
export function isSameModel(listed: string, name: string): boolean {
  return listed === name || listed === `${name}:latest`;
}
