import { describe, expect, it } from "vitest";
import { z } from "zod";
import { err, ok } from "../result.ts";
import { FakeProvider } from "./fake-provider.ts";

const request = { system: "system", prompt: "prompt", schema: z.string() };

describe("FakeProvider", () => {
  it("returns responses in order and records requests", async () => {
    const failure = err({ code: "rate_limited", message: "Slow down" } as const);
    const provider = new FakeProvider([failure, ok("answer")]);

    expect(await provider.generateStructured(request)).toEqual(failure);
    expect(await provider.generateStructured(request)).toEqual(ok("answer"));
    expect(provider.requests).toEqual([request, request]);
  });

  it("fails loudly when it runs out of responses", async () => {
    await expect(new FakeProvider([]).generateStructured(request)).rejects.toThrow("no response");
  });
});
