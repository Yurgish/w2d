/**
 * The last version with espeak-ng inside: 2.0 dropped it, and Piper voices need it.
 * A new version comes only with a pull request that checks it and its hashes.
 */
export const ENGINE_VERSION = "1.13.8";

/** From `npm view <package>@<version> dist.integrity`. */
export const ENGINE_PACKAGES: Readonly<Record<string, string>> = {
  "sherpa-onnx-node":
    "MsDMBdhLFTZ1GwvcGSSQhnS7g/EA8OMH6IYysCVUOM7j8Icty9KRc0E6YT1A5fWBsZwRfKOeh88QC95aRvS8ag==",
  "sherpa-onnx-darwin-arm64":
    "FPNgJMgnWVl/KhRTIhG3KL3A4Om63Rn4YKXc9/uHY7SzLcvqLJLc/h7UBWJwduXvv7K18t5NpxHR6XgXn4sjWw==",
  "sherpa-onnx-darwin-x64":
    "7BLRpjM6w4f9W46/nmkmq8lEKUayhebvcpslCVQ+6QN2uReYlZEMDZlSpXMjme+hUFrPfRz8P3UNq8ep/4d19g==",
  "sherpa-onnx-linux-x64":
    "6plnhjagsSeTntCgnlag86hWbs/uZE9Crms1LgOb68/1nKsIQjMd+WG519m+aPwT6TrsBOiEMzrx41t8sL5L5g==",
  "sherpa-onnx-linux-arm64":
    "Tlg7a70b/Wge3OF8IgTHF9jhSVCsLyKQKhwc4BsJ5A+dL/SrFtGBjzuHp4XeLhiiOT7afCxX5PdSn/D4c8Lnuw==",
  "sherpa-onnx-win-x64":
    "oZF1c9VPOKtMwn83Bboc5XSWL+76BRoyB3eUuVnCknBKxwSULZU2Foia9VHWzU+n4I12rPsP6z6H9Rp1hD9o8g==",
  "sherpa-onnx-win-ia32":
    "H0Ojln9hfvM+pxWqW0cnjB/XK8/JPq4/k0IWu2JpY5Z458M3zv+XC3Hu+wmot3AoH/K1Bgt23n/tTKtPV9x8qg==",
};

/** `undefined` if there is no build for this system. */
export function nativePackage(platform: string, arch: string): string | undefined {
  const name = `sherpa-onnx-${platform === "win32" ? "win" : platform}-${arch}`;
  return name in ENGINE_PACKAGES ? name : undefined;
}

export function isEngineSupported(platform: string, arch: string): boolean {
  return nativePackage(platform, arch) !== undefined;
}
