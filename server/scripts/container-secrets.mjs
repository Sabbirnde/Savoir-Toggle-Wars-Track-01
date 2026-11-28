/* global console, process */
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { parseEnv } from "node:util";
import { randomBytes } from "node:crypto";
import { URL } from "node:url";
import { parseEnvironment } from "../dist/config/env.js";

const destination = new URL("../.wrangler/container-secrets.json", import.meta.url);
const raw = parseEnv(readFileSync(new URL("../.env.docker", import.meta.url), "utf8"));
const source = {
  ...raw,
  NODE_ENV: "production",
  CORS_ORIGIN: "https://savoir-client.sabbirhossainnde.workers.dev",
};
const parsed = parseEnvironment({ ...source, REDIS_URL: "redis://unused.invalid:6379" });
if (!parsed.AUTH_ENABLED) throw new Error("Production requires authentication");
const runtime = Object.fromEntries(
  Object.entries(source).filter(
    ([key]) =>
      key in parsed &&
      parsed[key] !== undefined &&
      !["DATABASE_URL", "REDIS_URL", "DASHBOARD_CACHE_REDIS_URL"].includes(key),
  ),
);
for (const key of [
  "AUTH_ENABLED",
  "EMAIL_VERIFICATION_ENABLED",
  "MAIL_ENABLED",
  "MONITORING_ENABLED",
  "GOOGLE_AUTH_ENABLED",
  "PUBLISHING_ENABLED",
])
  runtime[key] = String(parsed[key]);
for (const key of ["DATABASE_APP_URL", "S3_ENDPOINT"]) {
  const hostname = new URL(runtime[key]).hostname;
  if (!hostname.includes(".") || ["localhost", "127.0.0.1", "[::1]"].includes(hostname))
    throw new Error(`${key} must use a hosted service`);
}
runtime.PLATFORM_GATEWAY_TOKEN = existsSync(destination)
  ? JSON.parse(readFileSync(destination, "utf8")).PLATFORM_GATEWAY_TOKEN
  : randomBytes(48).toString("hex");
if (
  typeof runtime.PLATFORM_GATEWAY_TOKEN !== "string" ||
  runtime.PLATFORM_GATEWAY_TOKEN.length < 32
)
  throw new Error("Invalid gateway token");
runtime.DEPLOYMENT_PROBE_TOKEN = existsSync(destination)
  ? (JSON.parse(readFileSync(destination, "utf8")).DEPLOYMENT_PROBE_TOKEN ??
    randomBytes(48).toString("hex"))
  : randomBytes(48).toString("hex");
mkdirSync(new URL("../.wrangler/", import.meta.url), { recursive: true });
writeFileSync(destination, JSON.stringify(runtime), { mode: 0o600 });
const upload = { ...runtime };
if (process.argv.includes("--preserve-gateway")) delete upload.PLATFORM_GATEWAY_TOKEN;
writeFileSync(
  new URL("../.wrangler/container-upload-secrets.json", import.meta.url),
  JSON.stringify(upload),
  { mode: 0o600 },
);
console.log(
  `Prepared ${Object.keys(runtime).length} runtime settings without printing values; no Redis or administrator credentials included.`,
);
