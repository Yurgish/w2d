import type { AudioFile, Result, WordSourceError } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { DomUtils, parseDocument } from "htmlparser2";
import { z } from "zod";
import type { WikimediaClient } from "#api/wikimedia-client.types.ts";

const MetadataValue = z.object({ value: z.string() }).optional();

const Files = z.object({
  query: z.object({
    pages: z.array(
      z.object({
        videoinfo: z
          .array(
            z.object({
              descriptionurl: z.string(),
              derivatives: z.array(
                z.object({ src: z.string(), transcodekey: z.string().optional() }),
              ),
              // An empty array if the file has no metadata.
              extmetadata: z
                .object({ Artist: MetadataValue, LicenseShortName: MetadataValue })
                .catch({}),
            }),
          )
          .optional(),
      }),
    ),
  }),
});

/** Takes the MP3 that Commons makes from every file: not all Anki clients play the original. */
export async function loadFromCommons(
  client: WikimediaClient,
  fileName: string,
): Promise<Result<AudioFile, WordSourceError>> {
  const files = await client.query(
    "commons.wikimedia.org",
    {
      action: "query",
      titles: `File:${fileName}`,
      prop: "videoinfo",
      viprop: "url|derivatives|extmetadata",
      viextmetadatafilter: "Artist|LicenseShortName",
    },
    Files,
  );
  if (!files.ok) {
    return files;
  }
  const file = files.value?.query.pages[0]?.videoinfo?.[0];
  const mp3 = file?.derivatives.find(({ transcodekey }) => transcodekey === "mp3");
  if (!file || !mp3) {
    return err({ code: "invalid_response", message: `Commons has no MP3 of "${fileName}"` });
  }

  const data = await client.download(mp3.src);
  if (!data.ok) {
    return data;
  }
  const { Artist, LicenseShortName } = file.extmetadata;
  return ok({
    data: data.value,
    extension: "mp3",
    author: Artist ? readAuthor(Artist.value) : null,
    license: LicenseShortName?.value ?? null,
    pageUrl: file.descriptionurl,
    synthetic: false,
  });
}

/** Lingua Libre writes "Speaker: …" and "Recorder: …" on separate lines: the voice matters. */
function readAuthor(html: string): string | null {
  const [line] = DomUtils.textContent(parseDocument(html)).trim().split("\n");
  return line?.replace(/^Speaker:\s*/u, "") || null;
}
