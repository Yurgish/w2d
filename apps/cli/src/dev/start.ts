import { SANDBOX_ENV } from "./sandbox.ts";

Object.assign(process.env, SANDBOX_ENV);
// pnpm starts scripts in the folder of the package, but paths like `--file` are typed from here.
process.chdir(process.env.INIT_CWD ?? ".");
await import("#index.ts");
