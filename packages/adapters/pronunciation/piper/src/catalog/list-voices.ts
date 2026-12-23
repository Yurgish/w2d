import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { DownloadError } from "#download/download.types.ts";
import { parseVoiceKey } from "#voices/parse-voice-key.ts";
import type { Voice } from "#voices/voice.types.ts";
import { Release } from "./release.schema.ts";
import { listSamples, sampleUrl } from "./voice-samples.ts";

const RELEASE = "https://api.github.com/repos/k2-fsa/sherpa-onnx/releases/tags/tts-models";
const ASSET = /^vits-piper-(.+?)(-int8)?\.tar\.bz2$/;
const SHA256 = /^sha256:([\da-f]{64})$/;

/** The smaller int8 copy of a voice if there is one. Assets without a checksum are left out. */
export async function listVoices(
  userAgent: string,
  fetchFn: typeof fetch,
): Promise<Result<Voice[], DownloadError>> {
  const [release, samples] = await Promise.all([
    readRelease(userAgent, fetchFn),
    listSamples(userAgent, fetchFn),
  ]);
  if (!release.ok) {
    return release;
  }
  const voices = new Map<string, Voice & { isSmall: boolean }>();
  for (const { name, browser_download_url, size, digest } of release.value.assets) {
    const [, key = "", small] = ASSET.exec(name) ?? [];
    const parts = parseVoiceKey(key);
    const sha256 = SHA256.exec(digest ?? "")?.[1];
    if (parts === undefined || sha256 === undefined) {
      continue;
    }
    const isSmall = small !== undefined;
    if (voices.get(key)?.isSmall && !isSmall) {
      continue;
    }
    voices.set(key, {
      key,
      language: `${parts.language}-${parts.region}`,
      name: parts.name,
      quality: parts.quality,
      url: browser_download_url,
      sha256,
      size,
      sample: samples.has(key) ? sampleUrl(parts) : undefined,
      isSmall,
    });
  }
  return ok([...voices.values()].map(({ isSmall: _, ...voice }) => voice));
}

async function readRelease(
  userAgent: string,
  fetchFn: typeof fetch,
): Promise<Result<Release, DownloadError>> {
  try {
    const response = await fetchFn(RELEASE, { headers: { "User-Agent": userAgent } });
    if (!response.ok) {
      return err({ code: "unavailable", message: `the list of voices: HTTP ${response.status}` });
    }
    return ok(Release.parse(await response.json()));
  } catch (error) {
    return err({ code: "unavailable", message: `the list of voices: ${String(error)}` });
  }
}
