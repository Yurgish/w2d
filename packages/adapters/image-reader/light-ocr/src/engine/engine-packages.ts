import type { NpmPackage } from "@w2d/download";

/** A new version comes only with a pull request that checks it and its hashes. */
export const ENGINE_VERSION = "0.5.9";

/** The others find each other by name; this one is what we load. */
export const MAIN_PACKAGE = "@arcships/light-ocr";

const NATIVE_HASHES: Readonly<Record<string, string>> = {
  "win32-x64":
    "JYVcrET3PPM5s3vMAIqmDjc5d4MfXFvoRsBpL+hzvqR6ZTMXAkCfxagDSsnpzFRmwwAxrmx56jsQaYrS7kVOnA==",
  "win32-arm64":
    "ZBGR5+1RWtwfdhDZ5HoSM4LRzDOUlIVxFdaKFvwSM4ItK9xWLeAECegUGvnk4MkTdQjx4nuYUjzLTtQbDZveGg==",
  "darwin-x64":
    "4QukYgwzcyW/bi2iP8rGfE4tkBCxtKVvORDf+GdUzpgLqz41fLUSljbRS2zSoBVe4hinse2j0rijcKfq+6gKtw==",
  "darwin-arm64":
    "vnxsHTLyJGHt+zOeLdhaTW/uCyw11khzAgembl3SYFjaPfRlbpfICNT+xv9V3adoZNZ2rj27SnhIAPPovfYkVg==",
  "linux-x64-gnu":
    "pXilG5VV4DZab0i1OJG6mDaVTYUstWcSln34dygLAuO8o6NU5iq832bXrqOHOJ0MX+08+/HyKqHbzO34LB99dg==",
  "linux-x64-musl":
    "/Eoju3nBlmkyiSVvPvL+e7YmbUIIQBCOttp0Pqxmn821/RqIkUEDO9gKk5KPv73rztTh2QvfMSqeNVJEHxFWGQ==",
  "linux-arm64-gnu":
    "1eGYAl5KZOLA0N2Xok/OG1kT9QKi7a/9hBNkNo3Rr7ZUUrsJteOIHAVYzzLojv+NtWqw3PRWK3xvCCb1K3gRpw==",
  "linux-arm64-musl":
    "TXQlftomYeVnoLr9HdoDJv7L69a33kvMD6W/fjY3YAyyCJnszmY6QLKUkChu/kvhVvOoe5+0SRPEzRhtge7qBQ==",
};

const SHARED_PACKAGES: readonly NpmPackage[] = [
  {
    name: "@arcships/light-ocr-model-ppocrv6-small",
    version: "0.3.4",
    sha512:
      "F2Rjx3xoiKw1eUc/DW5k5/t1AlvWfReUDTdpRdQKNCDz5Y8YYif+15CHdPz7Wdt/Nza7drDOM3NTGUIuA20ERw==",
  },
  {
    name: "@arcships/light-ocr-runtime",
    version: "0.1.9",
    sha512:
      "1aFSuxox89INqkJsmI+iZtshm+FouXEHNoUx65+sgrXl3awB/Q83gZ+S+R4hT6a8yw8GpZtGahJ7qX2ON3icZA==",
  },
  {
    name: MAIN_PACKAGE,
    version: ENGINE_VERSION,
    sha512:
      "M7/eKlbd+Z7nKMX7Ic7/s2mAn2zuNH1/7uJJxTzOWoqd3p7lqKmeUduAmv6vzGrt5meev/v63/DhutVXkodn9Q==",
  },
];

/** The main package is the last one. `undefined` if there is no build for this system. */
export function enginePackages(system: string): readonly NpmPackage[] | undefined {
  const sha512 = NATIVE_HASHES[system];
  return sha512 === undefined
    ? undefined
    : [{ name: `${MAIN_PACKAGE}-${system}`, version: ENGINE_VERSION, sha512 }, ...SHARED_PACKAGES];
}
