import { createHash } from "node:crypto";
import { expect, it, vi } from "vitest";
import { downloadVerified } from "./download-verified.ts";

const data = new Uint8Array([1, 2, 3]);
const sha256 = createHash("sha256").update(data).digest("hex");
const fetchWith = (response: Response | Error) =>
  vi.fn<typeof fetch>(async () => {
    if (response instanceof Error) {
      throw response;
    }
    return response;
  });

it("gives the data when the checksum matches", async () => {
  const fetch = fetchWith(new Response(data));
  const checksum = { algorithm: "sha256", digest: sha256, encoding: "hex" } as const;

  expect(await downloadVerified("https://x/a", checksum, fetch)).toEqual({ ok: true, value: data });
});

it.each([
  ["another checksum", new Response(new Uint8Array([9])), "corrupted"],
  ["an HTTP error", new Response(null, { status: 404 }), "unavailable"],
  ["no network", new Error("offline"), "unavailable"],
])("refuses %s", async (_name, response, code) => {
  const checksum = { algorithm: "sha256", digest: sha256, encoding: "hex" } as const;

  expect(await downloadVerified("https://x/a", checksum, fetchWith(response))).toMatchObject({
    error: { code },
  });
});
