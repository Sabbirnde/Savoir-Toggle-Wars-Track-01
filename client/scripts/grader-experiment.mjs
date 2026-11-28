import { createHash, randomUUID } from "node:crypto";
import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { chromium, expect } from "@playwright/test";

const { values } = parseArgs({ options: {
  "experiment": { type: "string" },
  "seed": { type: "string" },
  "visitors": { type: "string", default: "600" },
  "concurrency": { type: "string", default: "2" },
  "origin": { type: "string", default: "http://127.0.0.1:3000" },
  "commit": { type: "string" },
  "model": { type: "string", default: "preview-responsive" },
} });
const origin = new URL(values.origin).origin;
const total = Number(values.visitors);
const concurrency = Number(values.concurrency);
const experiment = Number(values.experiment);
if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname) ||
    !Number.isSafeInteger(total) || total < 1 || total > 600 ||
    !Number.isSafeInteger(concurrency) || concurrency < 1 || concurrency > 16 ||
    !Number.isSafeInteger(experiment) || experiment < 1 || !values.seed || !values.commit ||
    !["preview-responsive", "variant-blind"].includes(values.model)) {
  throw new Error("Provide a local --origin, --experiment, --seed, and --commit. Use 1–600 visitors, 1–16 concurrent contexts, and model preview-responsive or variant-blind.");
}

const flagName = "savoir_grader_report_preview";
const acceptedEvent = "savoir_grader_audit_accepted";
const runId = randomUUID();
const directory = join("test-results", "grader-experiment", runId);
const schedule = Array.from({ length: total }, (_, index) => {
  const draw = createHash("sha256").update(JSON.stringify([values.seed, index])).digest().readUInt32BE() / 2 ** 32;
  const needsPreview = values.model === "preview-responsive" && draw < 0.3;
  return { index, identity: randomUUID(), profile: draw < 0.2 ? "ready" : needsPreview ? "needs-preview" : "browsing" };
});
await mkdir(directory, { recursive: true });
await writeFile(join(directory, "manifest.json"), JSON.stringify({
  runId, experiment, origin, seed: values.seed, commit: values.commit, model: values.model,
  fixtureVersion: 1, concurrency, startedAt: new Date().toISOString(), schedule,
}, null, 2));
console.log(directory);

const browser = await chromium.launch(process.platform === "win32" ? { channel: "msedge" } : {});
const results = [];
let cursor = 0;
let ledger = Promise.resolve();

async function visit(visitor) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
  const row = { ...visitor, arm: null, exposureAt: null, acceptedAt: null, failure: null };
  try {
    await context.addInitScript(({ identity, origin }) => {
      if (location.origin === origin) localStorage.setItem("savoir:grader:visitor", identity);
    }, { identity: visitor.identity, origin });
    const page = await context.newPage();
    const token = "b".repeat(32);
    await context.route(url => url.origin === origin && url.pathname.startsWith("/v1/"), route => {
      const pathname = new URL(route.request().url()).pathname;
      const data = (value, status = 200) => route.fulfill({ status, json: { success: true, data: value } });
      if (pathname === "/v1/auth/csrf") return data({ csrfToken: "experiment-fixture" });
      if (pathname === "/v1/billing/meter/grader-estimate") return data({
        rows: [], credits: 0, features: { scans: 1 }, expiresAt: new Date(Date.now() + 600000).toISOString(),
      });
      if (pathname === "/v1/grader/submit" && route.request().method() === "POST") {
        return data({ reportId: "experiment-fixture", shareToken: token, status: "pending", progress: 5 }, 202);
      }
      if (pathname === "/v1/grader/reports/" + token) return data({ status: "running", progress: 25 });
      return route.abort();
    });

    // Verify the experiment on evaluation, before the page can emit an exposure.
    await context.route("https://edge.api.flagsmith.com/api/v1/identities/**", async route => {
      const response = await route.fetch();
      const body = await response.json().catch(() => null);
      const flag = body?.flags?.find(item => item.feature.name === flagName);
      const assigned = flag?.metadata?.experiment;
      if (!response.ok() || assigned?.id !== experiment || !assigned.in_experiment) {
        row.failure = "Unexpected Flagsmith experiment or enrollment";
        return route.abort();
      }
      row.arm = flag.variant;
      await route.fulfill({ response });
    });
    page.on("response", response => {
      if (new URL(response.url()).hostname !== "events.api.flagsmith.com" ||
          response.request().method() !== "POST" || !response.ok()) return;
      for (const event of response.request().postDataJSON()?.events ?? []) {
        if (event.identifier !== visitor.identity) continue;
        if (event.event === "$flag_exposure" && event.feature_name === flagName &&
            event.metadata?.experiment_id === experiment && event.value === row.arm) {
          row.exposureAt ??= event.timestamp;
        }
        if (event.event === acceptedEvent) row.acceptedAt ??= event.timestamp;
      }
    });

    await page.goto(origin + "/grader", { timeout: 30000 });
    await expect.poll(() => row.failure || row.exposureAt, { timeout: 15000 }).toBeTruthy();
    if (row.failure) throw new Error(row.failure);
    const preview = page.getByRole("region", { name: "Example audit report" });
    await expect(preview).toHaveCount(row.arm === "sample-preview" ? 1 : 0);
    if (visitor.profile === "ready" ||
        (visitor.profile === "needs-preview" && await preview.getByText("Sample data", { exact: true }).isVisible())) {
      await page.getByPlaceholder("e.g. Acme Corp").fill("Northstar Desk");
      await page.getByPlaceholder("e.g. acme.com").fill("northstar-desk.example");
      await page.getByRole("button", { name: "Run Free AI Audit" }).click();
      await expect(page.getByRole("heading", { name: "Auditing Northstar Desk" })).toBeVisible();
      await expect.poll(() => row.acceptedAt, { timeout: 15000 }).toBeTruthy();
      if (row.acceptedAt < row.exposureAt || row.acceptedAt - row.exposureAt > 600000) {
        throw new Error("Accepted event outside the attribution window");
      }
    }
  } catch (error) {
    row.failure ??= error.message.split("\n")[0];
  } finally {
    await context.close();
  }
  return row;
}

try {
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (cursor < schedule.length) {
      const row = await visit(schedule[cursor++]);
      results.push(row);
      ledger = ledger.then(() => appendFile(join(directory, "ledger.jsonl"), JSON.stringify(row) + "\n"));
      await ledger;
    }
  }));
} finally {
  await browser.close();
}

const summary = {
  runId,
  finishedAt: new Date().toISOString(),
  attempted: results.length,
  failures: results.filter(row => row.failure).length,
  arms: Object.fromEntries(["control", "sample-preview"].map(arm => {
    const rows = results.filter(row => row.arm === arm);
    return [arm, { exposed: rows.filter(row => row.exposureAt).length, accepted: rows.filter(row => row.acceptedAt).length }];
  })),
};
await writeFile(join(directory, "summary.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
if (summary.failures) process.exitCode = 1;
