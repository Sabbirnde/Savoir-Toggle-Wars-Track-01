/* global AbortSignal, console, fetch, process */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { URL } from "node:url";

const api = "https://savoir-api.sabbirhossainnde.workers.dev";
const frontend = "https://savoir-client.sabbirhossainnde.workers.dev";
const runtime = JSON.parse(
  readFileSync(new URL("../.wrangler/container-secrets.json", import.meta.url), "utf8"),
);
for (const target of ["api-live", "api-ready", "frontend"]) {
  const response = await fetch(`${api}/__platform`, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(120000),
    headers: {
      Authorization: `Bearer ${runtime.DEPLOYMENT_PROBE_TOKEN ?? runtime.PLATFORM_GATEWAY_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ operation: "probe", target }),
  });
  assert.equal(response.status, 200, `${target} probe returned ${response.status}`);
  await response.body?.cancel();
  console.log(`${target}: healthy`);
}
if (process.argv.includes("--public")) {
  for (const path of ["/pricing", "/operator/login", "/updates", "/v1/billing/meter/catalog"]) {
    const response = await fetch(`${frontend}${path}`, { signal: AbortSignal.timeout(30000) });
    assert.equal(response.status, 200, `${path} returned ${response.status}`);
    await response.body?.cancel();
    console.log(`${path}: healthy`);
  }
  const loginPage = await fetch(`${frontend}/login`, {
    redirect: "manual",
    signal: AbortSignal.timeout(120000),
  });
  assert.equal(loginPage.status, 200, "Public login page failed");
  await loginPage.body?.cancel();
  const ready = await fetch(`${frontend}/v1/health/ready`, { signal: AbortSignal.timeout(30000) });
  assert.equal(ready.status, 200, "Public frontend API proxy is not ready");
  await ready.body?.cancel();
  const csrf = await fetch(`${frontend}/v1/auth/csrf`, { signal: AbortSignal.timeout(30000) });
  assert.equal(csrf.status, 200, "CSRF endpoint failed");
  const token = (await csrf.json()).data.csrfToken;
  const cookie = csrf.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
  assert.ok(cookie.includes("savoir_csrf="), "CSRF cookie missing through frontend proxy");
  const login = await fetch(`${frontend}/v1/auth/login`, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": token,
      Cookie: cookie,
      Origin: frontend,
    },
    body: JSON.stringify({
      email: `deployment-${randomUUID()}@example.invalid`,
      password: "Deployment-test-invalid-password!",
    }),
  });
  assert.equal(
    login.status,
    401,
    `Invalid credentials should return 401, received ${login.status}`,
  );
  await login.body?.cancel();
  console.log("Public login page, API proxy, CSRF cookie and invalid-password response: passed");
}
