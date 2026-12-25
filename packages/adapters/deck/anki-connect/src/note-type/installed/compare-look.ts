import { hashLook } from "#note-type/hash-look.ts";
import type { CardLook, NoteType } from "#note-type/note-type.types.ts";
import { signNoteType } from "#note-type/sign-note-type.ts";
import { TEMPLATE_VERSION } from "#note-type/template-version.ts";
import type { LookState } from "./installed.types.ts";

const SIGNATURE = /\s*\/\* w2d:(\d+):([\da-f]{8}) \*\/\s*$/u;

export function compareLook({ templates, css }: CardLook, wanted: NoteType): LookState {
  const [signature, version, hash] = SIGNATURE.exec(css) ?? [];
  if (Number(version) > TEMPLATE_VERSION) {
    return "newer";
  }
  if (
    signature === undefined ||
    hash !== hashLook({ templates, css: css.replace(SIGNATURE, "") })
  ) {
    return "edited";
  }
  return signNoteType(wanted).css.endsWith(signature.trim()) ? "current" : "outdated";
}
