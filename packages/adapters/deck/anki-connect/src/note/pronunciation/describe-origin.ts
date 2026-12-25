import type { Chosen, MissingReason, Result, WordPronunciation } from "@w2d/core";

/** For the hidden field: explains later why the card has this pronunciation or has none. */
export function describeOrigin({ transcription, audio }: WordPronunciation): object {
  return {
    ipa: describePart(transcription),
    // Such cards can get a recording of a person later.
    audio: {
      ...describePart(audio),
      ...(audio.ok && audio.value.value.synthetic && { synthetic: true }),
    },
  };
}

function describePart(part: Result<Chosen<unknown>, MissingReason>): object {
  if (!part.ok) {
    return { why: [part.error] };
  }
  const { source, accent, substitutions } = part.value;
  return {
    from: source,
    ...(accent !== null && { accent }),
    ...(substitutions.length > 0 && { why: substitutions }),
  };
}
