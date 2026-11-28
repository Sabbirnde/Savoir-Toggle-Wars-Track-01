import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const arms = ["control", "sample-preview"];
const directory = new URL("../../docs/track-01/", import.meta.url);
const read = file => JSON.parse(readFileSync(new URL(file, directory), "utf8").replace(/^\uFEFF/, ""));

function verifySnapshot(snapshot, metricId) {
  assert.equal(snapshot.status, "completed");
  assert.equal(snapshot.exposures.is_final, true);
  assert.equal(snapshot.results.is_final, true);
  assert.equal(snapshot.exposures.payload.excluded_identities, 0);
  const metric = snapshot.results.payload.metrics.find(entry => entry.metric_id === metricId);
  assert.ok(metric, "The frozen snapshot must contain the accepted-audit metric");
  const totals = Object.fromEntries(arms.map(arm => {
    const { n, sum } = metric.variants[arm];
    const exposures = snapshot.exposures.payload.timeseries.points.reduce(
      (total, point) => total + (point.new_identities[arm] ?? 0), 0,
    );
    const accepted = metric.conversions_timeseries.points.reduce(
      (total, point) => total + (point.converted_identities[arm] ?? 0), 0,
    );
    assert.equal(exposures, n);
    assert.equal(accepted, sum);
    assert.ok(Number.isInteger(n) && n > 0 && Number.isInteger(sum) && sum >= 0 && sum <= n);
    return [arm, { exposed: n, accepted: sum, rate: sum / n }];
  }));
  const absolute = totals["sample-preview"].rate - totals.control.rate;
  const relative = totals.control.rate ? absolute / totals.control.rate : null;
  console.log(JSON.stringify({
    experiment: snapshot.experiment_id,
    totals,
    liftPercentagePoints: 100 * absolute,
    relativeLift: relative,
    flagsmithInference: metric.inference?.["sample-preview"] ?? null,
  }, null, 2));
  return totals;
}

const measured = read("flagsmith-final.json");
assert.equal(measured.experiment_id, 1396);
const measuredTotals = verifySnapshot(measured, 1436);
assert.equal(arms.reduce((total, arm) => total + measuredTotals[arm].exposed, 0), 600);
const guardrail = measured.results.payload.metrics.find(entry => entry.metric_id === 1437);
for (const arm of arms) {
  assert.equal(guardrail.variants[arm].n, measuredTotals[arm].exposed);
  assert.equal(guardrail.variants[arm].sum, 0);
}

const validation = read("variant-blind-validation.json");
const { seed, rows, snapshot, acceptedMetricId } = validation;
assert.equal(validation.model, "variant-blind");
assert.equal(rows.length, validation.visitors);
const validationTotals = verifySnapshot(snapshot, acceptedMetricId);
const seen = new Set();
for (const row of rows) {
  assert.ok(Number.isInteger(row.index) && row.index >= 0 && row.index < rows.length);
  assert.ok(!seen.has(row.index), "Duplicate scheduled visitor");
  seen.add(row.index);
  assert.ok(arms.includes(row.arm));
  const draw = createHash("sha256").update(JSON.stringify([seed, row.index])).digest().readUInt32BE() / 2 ** 32;
  assert.equal(row.profile, draw < 0.2 ? "ready" : "browsing");
  assert.equal(row.accepted, row.profile === "ready");
}
for (const arm of arms) {
  const visits = rows.filter(row => row.arm === arm);
  assert.equal(visits.length, validationTotals[arm].exposed);
  assert.equal(visits.filter(row => row.accepted).length, validationTotals[arm].accepted);
}
console.log("Frozen exposure and conversion totals verified, including the variant-blind browser ledger.");
