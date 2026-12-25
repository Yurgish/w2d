import type { Labels } from "./labels.types.ts";

/** The AI names the forms itself, so any name can occur. */
export function formLabel(name: string, { forms }: Labels): string {
  return forms[name.toLowerCase()] ?? name;
}
