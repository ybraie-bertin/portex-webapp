import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SRC = path.resolve("../server/constants/events.ts");

const { EVENTS } = await import(pathToFileURL(SRC).href);

const DST = path.resolve("../client/src/shared/data/events.ts");

const content = `// AUTO-GENERATED. Ne pas éditer à la main.
export const EVENTS = ${JSON.stringify(EVENTS, null, 2)} as const;`;

await fs.mkdir(path.dirname(DST), { recursive: true });
await fs.writeFile(DST, content, "utf8");
console.log(`✅ Synced EVENTS -> ${DST}`);
