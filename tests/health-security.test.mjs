import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const routePath = path.resolve("src/app/api/health/route.ts");
const keepAlivePath = path.resolve(".github/workflows/keep-alive.yml");

test("/api/health does not expose database credentials, hostnames, schemas, tables, or raw errors", () => {
  const src = fs.readFileSync(routePath, "utf8");

  assert.doesNotMatch(src, /databaseUrl/, "must not return databaseUrl");
  assert.doesNotMatch(src, /DATABASE_URL/, "must not read/mask DATABASE_URL in response");
  assert.doesNotMatch(src, /dbInfo/, "must not return current_database/current_user/current_schema");
  assert.doesNotMatch(src, /tablesInDb/, "must not return tablesInDb");
  assert.doesNotMatch(src, /information_schema\.tables/, "must not enumerate database tables publicly");
  assert.doesNotMatch(src, /err\?\.message/, "must not echo raw error messages publicly");
  assert.match(src, /"database_unavailable"/, "must return a generic error code on 500");
  assert.match(src, /mode:\s*"lite"/, "must preserve lite liveness check");
});

test("legacy Render keep-alive workflow does not run on a 10-minute cron schedule", () => {
  const yml = fs.readFileSync(keepAlivePath, "utf8");

  assert.doesNotMatch(yml, /^\s*schedule:/m, "must not run scheduled cron on Vercel");
  assert.doesNotMatch(yml, /cron:/, "must not contain cron expression");
  assert.match(yml, /workflow_dispatch:/, "must keep manual dispatch trigger");
});
