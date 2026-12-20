import { readFileSync } from "node:fs";

// package.json は src/ からも dist/ からも1つ上の階層にある。
// release-please が上げる version をそのまま表示し、固定文字列とのずれを防ぐ。
const pkg = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf-8"),
) as { version: string };

export const VERSION: string = pkg.version;
