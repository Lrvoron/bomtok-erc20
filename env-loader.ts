/**
 * Совместимо с блокнотом Windows: UTF-16 LE/BE BOM и UTF-8 BOM перед dotenv.parse.
 */

import { parse as dotenvParse } from "dotenv";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export function decodeEnvFileBuffer(buf: Buffer): string {
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    return buf.subarray(3).toString("utf8");
  }

  if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe) {
    return buf.subarray(2).toString("utf16le");
  }

  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    return buf.subarray(2).toString("utf16be");
  }

  return buf.toString("utf8");
}

export function loadDotEnvIntoProcessEnv(dotEnvAbsolutePath: string): void {
  if (!existsSync(dotEnvAbsolutePath)) {
    return;
  }

  const txt = decodeEnvFileBuffer(readFileSync(dotEnvAbsolutePath)).replace(
    /^\uFEFF/,
    "",
  );
  const parsed = dotenvParse(txt);
  for (const [key, val] of Object.entries(parsed)) {
    if (typeof val === "string") {
      process.env[key] = val;
    }
  }
}

export function loadDotEnvFromProjectRoot(projectRootDir: string): void {
  loadDotEnvIntoProcessEnv(resolve(projectRootDir, ".env"));
}
