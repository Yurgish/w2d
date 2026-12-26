/** Why a copied text may be not what the user wants to send to the AI. */
export type ClipboardDoubt = "long" | "private";

export type Copied =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "image"; readonly image: Uint8Array };
