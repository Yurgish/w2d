export type PiperOutcome =
  | { readonly kind: "voice"; readonly voice: string; readonly language: string }
  | { readonly kind: "off" | "removed"; readonly folder: string };
