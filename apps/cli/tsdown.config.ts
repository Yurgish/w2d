import { defineConfig } from "tsdown";
import { thirdPartyLicenses } from "./src/dev/package/third-party-licenses.ts";

/** One file with our code and all libraries, except those in `dependencies`. */
export default defineConfig({
  entry: "src/index.ts",
  platform: "node",
  target: "node22.12",
  outExtensions: () => ({ js: ".js" }),
  dts: false,
  // A native module has a file for each system, so npm installs it.
  deps: { onlyBundle: false, onlyImport: ["@napi-rs/keyring"] },
  inputOptions: { resolve: { conditionNames: ["@w2d/source", "node", "import", "default"] } },
  outputOptions: { codeSplitting: false },
  copy: "../../LICENSE",
  plugins: [thirdPartyLicenses("THIRD-PARTY-LICENSES.txt")],
});
