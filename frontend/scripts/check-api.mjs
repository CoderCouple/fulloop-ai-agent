// Fails (exit 1) when src/api/schema.gen.ts is out of date with src/api/openapi.json.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const spec = "src/api/openapi.json";
const current = "src/api/schema.gen.ts";
if (!existsSync(spec)) {
  console.error(`check:api: ${spec} not found (the backend writes it).`);
  process.exit(1);
}
const out = join(mkdtempSync(join(tmpdir(), "api-")), "schema.gen.ts");
execFileSync("npx", ["openapi-typescript", spec, "-o", out], { stdio: "inherit" });
const fresh = readFileSync(out, "utf8");
const existing = existsSync(current) ? readFileSync(current, "utf8") : "";
if (fresh !== existing) {
  console.error(`check:api: ${current} is stale. Run \`npm run gen:api\` and commit the result.`);
  process.exit(1);
}
console.log("check:api: generated API types are up to date.");
