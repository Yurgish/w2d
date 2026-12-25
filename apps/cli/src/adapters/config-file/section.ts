/** A part of the settings file as an object; anything else, like a list, counts as empty. */
export function section(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? { ...value } : {};
}
