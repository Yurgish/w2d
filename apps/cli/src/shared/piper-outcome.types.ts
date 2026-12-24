export type PiperOutcome =
  | {
      readonly kind: "voice";
      readonly choice: { readonly voice: string; readonly speaker: number };
      readonly language: string;
    }
  | { readonly kind: "off" | "removed"; readonly folder: string };
