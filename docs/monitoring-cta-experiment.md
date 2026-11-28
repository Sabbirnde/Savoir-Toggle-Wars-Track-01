# Savoir monitoring CTA experiment

**Hypothesis.** On a completed AI Search Grader report, **Start Monitoring This Site** makes the next action clearer and increases the share of exposed browser identities that activate the bottom monitoring CTA within ten minutes.

| Setting | Value |
| --- | --- |
| Eligibility | Completed report and visible bottom monitoring CTA |
| Control | Convert to Monitored Project |
| Treatment | Start Monitoring This Site |
| Flag | `savoir_grader_monitoring_cta`, default value `standard`, treatment key and value `start-monitoring` |
| Primary metric | Monitoring CTA click rate, Flagsmith Occurrence event `savoir_grader_monitoring_cta_clicked`, higher is better |
| Denominator | Unique browser identities exposed to the bottom CTA, including those who leave without clicking |
| Attribution | From first exposure through ten minutes, using the same anonymous browser ID after reload |

Both labels open the existing monitoring setup. The report's other actions retain their existing labels and do not generate the click event. Experiment telemetry contains the anonymous identity, flag, arm, and timestamps. It does not include the report token or domain. [Flagsmith instrumentation](https://docs.flagsmith.com/experimentation/run-an-experiment)

## Smoke configuration

Flagsmith Smoke experiment **1628** enrolls 100% of the isolated environment with a 50/50 split and attaches metric **1652**. Run the client with that environment's public key in `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY` and use a completed-report fixture for browser QA. The flag starts disabled in other environments.

On November 28 at 3:35 PM Dhaka time, Flagsmith attributed two clickers to control and one to treatment, with three control and two treatment exposures and zero excluded identities. These totals include diagnostic visits. The five completed browser checks verified the two labels, stable assignment and timestamp on reload, the same onboarding destination, suppression of late clicks and offscreen exposures, and the control fallback when assignment failed. The report was fixture-backed and the events went to live Flagsmith. This verifies attribution with scripted QA visitors.

## Real-visitor protocol

The live environment is **Savoir Monitoring CTA Live**, with Occurrence metric **1653**. On Nov 28, Cloudflare reported **1,846 frontend Worker requests over the previous seven days**. Worker requests include other routes and repeat requests. The eligible count comes from the bottom CTA's unique exposure events. [Cloudflare Workers metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)

### Control baseline

Keep the current label for all eligible visitors. Count unique completed-report visitors who see the bottom CTA and the subset who activate it within ten minutes. Run for seven full days to include weekday and weekend traffic. Read the baseline click rate and unique exposure count, then use the rate and exposure throughput to fix the randomized test's target and dates. Use a fresh experiment ID for the 50/50 phase.

[Live baseline 1630](https://app.flagsmith.com/project/56765/environment/Sbn9GfjwFyoXZvdmgAoJwx/experiments/1630) served **Convert to Monitored Project** to all eligible visitors from **3:48:19 PM to 4:24:05 PM Dhaka time on November 28, 2026**. It ended early when the team chose to run the immediate pilot. Use experiment 1642 for the pilot counts.

The [production frontend](https://savoir-client.sabbirhossainnde.workers.dev/grader) started the baseline on Worker version `a3a58788-e12e-48bf-97cc-9b36f6884da5`. The version preview and production checks verified HTTP 200 from the proxied API and confirmed the original label and live Flagsmith environment on a completed-report fixture before baseline activation.

### Launched 24-hour pilot

[Live pilot 1642](https://app.flagsmith.com/project/56765/environment/Sbn9GfjwFyoXZvdmgAoJwx/experiments/1642) started at **4:24:15 PM Dhaka time on November 28, 2026**. Flagsmith enrolls 100% of eligible visitors and divides them evenly between the two CTA labels. The first checkpoint is **November 29 at 4:24:15 PM Dhaka time**. Review at **4:34:15 PM** so conversions have ten minutes to arrive for visitors exposed by the checkpoint. Record the actual snapshot timestamp. The checkpoint is a review time and does not automatically end enrollment.

This short run is exploratory. Five percentage points remains the useful-lift reference. Report exposure and unique click counts with rates and uncertainty when available. Describe sparse or zero counts as inconclusive. Keep planned, adequately powered follow-up separate from this pilot.

Deployment QA verified both assigned labels on a completed-report fixture at the production hostname. The browser intercepted QA event uploads to keep these checks outside the live counts.

### If Flagsmith shows no data

Open a completed report on the deployed Savoir site and scroll until the bottom monitoring button is visible. Loading the grader form alone does not enroll a visitor. The button sends the conversion event when activated within ten minutes of the first exposure. Review the pilot's **Exposures** panel after refreshing. Flagsmith refreshes analysis on demand and limits refreshes to once every five minutes. The analysis can continue to show **Collecting data** with fewer than 50 exposed identities or five conversions in an arm. [Flagsmith analysis and refresh behavior](https://docs.flagsmith.com/experimentation/analyse-an-experiment)

On November 28 the missing-data investigation found that the grader could keep an earlier Flagsmith assignment when a visitor navigated from the form to a completed report in the same tab. Worker version `fc41fd0a-a7b6-4c2a-8d9e-e88d0fb611f3` refreshes a reused SDK session on report entry while preserving the browser identity. Reload any report that was open before the fix.

### Planning a powered 50/50 comparison

- **Minimum useful lift.** Use **+5 percentage points**, equivalent to five more clicks per 100 exposed visitors. This is a planning threshold for the copy change. The endpoint measures intent to start monitoring. Setup completion is a separate product outcome.
- **Enrollment target.** Use the control baseline to estimate the equal-arm sample needed to detect a five-point lift with 80% power at a two-sided 5% error rate. For example, from 10% to 15% requires about 686 exposed identities per arm, while 20% to 25% requires about 1,094 per arm. These are planning estimates. Flagsmith reports Bayesian uncertainty at analysis time.
- **Observation window.** Divide twice the per-arm target by the measured daily exposure rate, round up to whole weeks, and plan at least two full weeks. If the forecast is more than four weeks, use a four-week exploratory window and disclose the expected sample shortfall. Fix the sample target and window before starting the split, then analyze at the planned endpoint. Allow the last ten-minute attribution windows to settle when capturing the final results.
- **Interpretation.** Record exposures, distinct clickers, click rate per arm, absolute percentage-point difference, relative lift, the 95% credible interval and probability of beating control. Check allocation and excluded identities. Treat the outcome as inconclusive if the interval includes zero or exposure quality is compromised. A positive interval and observed lift at or above five points meet the proposed copy-change rule.

The Smoke and Track 01 cohorts stay in their own environments. Use the live comparison only for real completed-report visitors. [Planning method](https://www.itl.nist.gov/div898/handbook/semstat/E-Handbook.pdf) · [Flagsmith result fields and data quality](https://docs.flagsmith.com/experimentation/analyse-an-experiment)
