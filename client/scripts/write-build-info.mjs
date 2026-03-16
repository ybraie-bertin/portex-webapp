// scripts/write-build-info.mjs
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const shouldStamp =
  process.env.CLIENT_STAMP === "1" || process.argv.includes("--stamp");

if (!shouldStamp) {
  console.log("[build-info] skipped (no flag)");
  process.exit(0);
}

const outDir = path.resolve("src/generated");
const outFile = path.join(outDir, "buildInfo.ts");
fs.mkdirSync(outDir, { recursive: true });

const iso = new Date().toISOString();
let commit = "unknown";
try {
  commit = execSync("git rev-parse --short HEAD").toString().trim();
} catch {}

const content = `// Auto-generated. Do not edit.
export const CLIENT_BUILD_DATE = ${JSON.stringify(iso)};
export const CLIENT_GIT_COMMIT = ${JSON.stringify(commit)};
`;
fs.writeFileSync(outFile, content, "utf8");
console.log(`[build-info] wrote ${outFile}`);
