/* global console, process */
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { URL, fileURLToPath } from "node:url";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

// Administrator credentials stay on this computer and outside every image.
const local = parseEnv(readFileSync(new URL("../.env.docker", import.meta.url), "utf8"));
const admin = parseEnv(readFileSync(new URL("../.env.docker.admin", import.meta.url), "utf8"));
if (!admin.DATABASE_URL?.trim())
  throw new Error(
    "DATABASE_URL is empty in server/.env.docker.admin; save the hosted owner connection there",
  );
let target;
try {
  target = new URL(admin.DATABASE_URL);
} catch {
  throw new Error("The migration connection URL is invalid; its value was not printed");
}
const runtime = new URL(local.DATABASE_APP_URL ?? "");
const host = (url) => url.hostname.replace(/-pooler(?=\.)/, "");
if (
  !["postgres:", "postgresql:"].includes(target.protocol) ||
  host(target) !== host(runtime) ||
  target.pathname !== runtime.pathname ||
  target.port !== runtime.port ||
  target.username === runtime.username
)
  throw new Error("Use a separate administrator connection to the same hosted runtime database");
const pool = new Pool({
  connectionString: target.href,
  max: 1,
  connectionTimeoutMillis: 15000,
  statement_timeout: 120000,
});
try {
  const latest = await pool.query("SELECT to_regclass('drizzle.__drizzle_migrations') AS journal");
  const timestamp = latest.rows[0].journal
    ? Number(
        (await pool.query("SELECT max(created_at) AS latest FROM drizzle.__drizzle_migrations"))
          .rows[0].latest ?? 0,
      )
    : 0;
  const journal = JSON.parse(
    readFileSync(new URL("../drizzle/meta/_journal.json", import.meta.url), "utf8"),
  );
  const pending = journal.entries.filter((entry) => entry.when > timestamp);
  console.log(
    JSON.stringify({
      pending: pending.map((entry) => entry.tag),
      apply: process.argv.includes("--apply"),
    }),
  );
  if (pending.length && process.argv.includes("--apply")) {
    await migrate(drizzle(pool), {
      migrationsFolder: fileURLToPath(new URL("../drizzle/", import.meta.url)),
    });
    console.log(
      `Applied ${pending.length} pending migrations. Runtime credentials were not changed.`,
    );
  }
} catch (error) {
  console.error("Hosted migration check failed", { code: error?.code ?? error?.name });
  process.exitCode = 1;
} finally {
  await pool.end();
}
