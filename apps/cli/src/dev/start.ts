import { SANDBOX_ENV } from "./sandbox.ts";

Object.assign(process.env, SANDBOX_ENV);
await import("#index.ts");
