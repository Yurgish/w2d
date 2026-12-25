import { createHash } from "node:crypto";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Checksum, DownloadError } from "./download.types.ts";

/** Nothing comes back unless it has exactly the expected checksum. */
export async function downloadVerified(
  url: string,
  checksum: Checksum,
  fetchFn: typeof fetch,
): Promise<Result<Uint8Array, DownloadError>> {
  let data: Uint8Array;
  try {
    const response = await fetchFn(url);
    if (!response.ok) {
      return err({ code: "unavailable", message: `${url}: HTTP ${response.status}` });
    }
    data = new Uint8Array(await response.arrayBuffer());
  } catch (error) {
    return err({ code: "unavailable", message: `${url}: ${String(error)}` });
  }
  const actual = createHash(checksum.algorithm).update(data).digest(checksum.encoding);
  return actual === checksum.digest
    ? ok(data)
    : err({ code: "corrupted", message: `${url}: the checksum does not match` });
}
