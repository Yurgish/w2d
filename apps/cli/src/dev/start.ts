import { SANDBOX_ENV } from "./sandbox.ts";

// Before the program starts: variables that are already set win over `.env`.
Object.assign(process.env, SANDBOX_ENV);
await import("../index.ts");
