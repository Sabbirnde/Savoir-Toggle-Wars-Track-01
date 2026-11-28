# Savoir Track 01 A/B test execution plan

**Track 01 · Test Something Real** · WeMakeDevs Toggle Wars · **$2,000 track prize**

**Submission deadline** — Sunday, November 29, 2026, at 8:30 PM Dhaka time (GMT+6).  
**Status** — Grader instrumentation and Smoke QA verified. The 600-visitor Measured run completed and reconciled with Flagsmith.

Use [test.md](test.md) as the experiment protocol and results record. This plan gives the team the implementation order, checkpoints, and submission schedule. [Official track overview](https://www.wemakedevs.org/hackathons/flagsmith) · [Official schedule](https://www.wemakedevs.org/hackathons/flagsmith/schedule)

## 1. Freeze the experiment

**Product hypothesis.** Showing an example report directly above the existing Savoir AI Search Grader form will increase the share of exposed browser identities with an accepted audit request within 10 minutes by at least **5 percentage points**. The preview lets visitors see what they will receive before entering a brand and domain.

| Setting | Decision |
| --- | --- |
| Surface | Public `/grader` page |
| A · Control | Current page and form. Reserved Flagsmith arm key `control`, default flag value `standard`. |
| B · Treatment | Same page with a read-only **Example audit report** card above the form. Show fictional AI visibility and citation examples, labeled **Sample data**. Use `sample-preview` as the variation key and value. |
| Multivariate flag | `savoir_grader_report_preview`, enabled |
| Assignment | 100% rollout within the isolated measured environment, split 50% A and 50% B by anonymous browser identity |
| Primary metric | **Accepted audit request rate**, Flagsmith `Occurrence`, higher is better. Event `savoir_grader_audit_accepted`. |
| Guardrail | **Submission error rate**, Flagsmith `Occurrence`, expected direction **should not increase**. Event `savoir_grader_audit_submit_error`. |
| Window | 10 minutes from the identity's first exposure in this run |
| Cohort | One fixed run of 600 scheduled scripted browser identities |

Use unique exposed identities as the denominator for both rates. Keep the form fields, validation, CTA, and API behavior identical across arms. Freeze the preview, profile probabilities, cohort size, seed, and decision rule before collecting the measured cohort. [Create an experiment](https://docs.flagsmith.com/experimentation/create-an-experiment) · [Create metrics](https://docs.flagsmith.com/experimentation/create-metrics)

### 1.1 Record the baseline

- [x] Capture the existing `/grader` form and submit flow at desktop and narrow viewport widths. The baseline was captured on November 27, 2026, from commit `406f94c` using Playwright and Microsoft Edge.
- [x] Pick two report outputs to illustrate. The preview uses AI Visibility Rate and Domain Citation Rate, both drawn from the [existing grader report](client/components/grader-report.tsx).
- [x] Write the preview heading and **Sample data** label. In a temporary browser prototype, both viewports showed the heading, label, metric names, and explanations as static text. A keyboard comparison confirmed the same form tab sequence with the prototype present and absent. Repeat this check against the implemented treatment in smoke testing.
- [x] Define the event boundary. A valid `202` response with an accepted audit or a valid `200` response with a cached report qualifies after first exposure and through the 10-minute cutoff. Clicking the button, local validation, polling, and viewing a report produce no primary event. Confirm the contract against the [submit handler](client/app/grader/page.tsx) and [grader route](server/src/routes/grader.routes.ts).
- [x] Record the run's start conditions, cutoff rule, and interpretation criteria in [test.md](test.md#baseline-and-measured-run-gates).

**Treatment copy**

> **Example audit report**  
> **Sample data** · Northstar Desk (fictional brand)  
> **AI Visibility Rate · 40%** — 20 of 50 sampled queries mentioned Northstar Desk.  
> **Domain Citation Rate · 16%** — 8 of 50 sampled queries cited `northstar-desk.example`.

Keep these values constant across B visits. Present them as static text in a labeled section with a heading. The section has no links, buttons, or added tab stops.

**Baseline evidence**

| Viewport | Before submission | After accepted response |
| --- | --- | --- |
| Desktop · 1440 × 1100 | [Existing form](docs/track-01-baseline/desktop-form.png) | [Audit-in-progress screen](docs/track-01-baseline/desktop-accepted.png) |
| Narrow · 390 × 844 | [Existing form](docs/track-01-baseline/narrow-form.png) | [Audit-in-progress screen](docs/track-01-baseline/narrow-accepted.png) |

In both viewports, the CTA was disabled with the required fields empty and enabled after entering the fictional brand and domain. Browser fixtures served the estimate, CSRF token, audit submission, and progress polling. The form sent `POST /v1/grader/submit`, received `202`, switched to **Auditing Northstar Desk**, and polled the returned report reference to show 25% progress. These captures document the browser flow for variant A before experiment implementation.

With both required fields filled and the estimate loaded, the recorded tab sequence from the first form field was **Brand Name → Website Domain → Industry or Category → Search Market / Country → optional competitor name → optional competitor domain → Run Free AI Audit**. The temporary preview added no focus stops.

## 2. Prepare Flagsmith before building

1. Create two Flagsmith Cloud environments, one for smoke testing and one for the measured synthetic run. In both, open **Environment Settings → Warehouse**, enable the managed warehouse, and select **Send your first event**. Start this first because initial processing can take a few hours.
2. After both warehouses show **Connected**, create the flag and metrics in each environment. Start the smoke experiment first. Create the measured experiment once the smoke checks pass because creating a Flagsmith experiment starts it immediately.
3. Configure the demo build to use the client environment key for the intended run. Keep manual QA and rehearsals in the smoke environment. Keep production users and production audit services outside the measured run. [Connect a warehouse](https://docs.flagsmith.com/experimentation/connect-a-warehouse) · [Create an experiment](https://docs.flagsmith.com/experimentation/create-an-experiment)

### 2.1 Configure each environment

- [x] Create and label the Flagsmith Cloud environments **Savoir Track 01 Smoke** and **Savoir Track 01 Measured** in the [Savoir project](https://app.flagsmith.com/project/56765).
- [x] Enable the managed warehouse in each environment and send a setup event. The SDK received HTTP `202` and the Cloud API reported one received event in each warehouse. The API status field read `created` for both.
- [x] Create `savoir_grader_report_preview` with `standard` as its baseline and `sample-preview` as both the treatment key and value. The flag is enabled in both Track 01 environments.
- [x] Create **Accepted audit request rate** with the exact event `savoir_grader_audit_accepted` and aggregation **Occurrence** in both environments.
- [x] Create **Submission error rate** with the exact event `savoir_grader_audit_submit_error` and aggregation **Occurrence** in both environments.
- [x] Start the smoke experiment with the preview flag, 100% rollout, and a 50/50 split. Attach **Accepted audit request rate** first with direction **increase**, and **Submission error rate** with direction **should not increase**.
- [x] Prepare `/grader` to initialize the Flagsmith browser SDK with the client-side key selected for the demo build. A browser check with fixture HTTP `200` and `403` responses verified that the SDK sent the configured key and the grader still accepted a fixture audit.
- [x] Set the smoke client environment key in the ignored `client/.env.local` file. A live SDK request from `/grader` returned HTTP `200` with the verified Smoke environment key.
- [x] Capture the measured experiment configuration at launch. The Cloud API verified experiment 1396, 100% enrollment, a 50/50 split, and both metric directions.

**Cloud verification record**

| Environment | Warehouse and setup event | Flag and metrics | Experiment |
| --- | --- | --- | --- |
| Savoir Track 01 Smoke | Warehouse 13406 · API status `created` · one setup event received | Flag 307091 enabled · metrics 1434 and 1435 | Experiment 1384 verified `running` on Nov 27 at 4:41 PM Dhaka time |
| Savoir Track 01 Measured | Warehouse 13407 · one setup event received before launch | Flag 307091 enabled · metrics 1436 and 1437 | Experiment 1396 verified running on Nov 27 at 5:04 PM Dhaka time |

The setup event was `savoir_track01_warehouse_setup`, sent through the SDK in each environment. It has a separate name from both experiment metrics. Flagsmith accepted the smoke experiment start after the first event was received.

Set `NEXT_PUBLIC_FLAGSMITH_ENVIRONMENT_KEY` to the **Client-side Environment Key** in `client/.env.local` or the process environment before starting development, using the [client environment template](client/.env.example) as a reference. For a demo build, supply the selected key before `npm run build` or `npm run build:cloudflare`. Restart development or rebuild when switching environments. Open `/grader` and check the Flagsmith `/api/v1/flags/` request in the browser Network panel. Record its status and the environment name after confirming it used the intended key. [Flagsmith SDK setup](https://docs.flagsmith.com/integrating-with-flagsmith/sdks/client-side-sdks/javascript)

[Measured experiment 1396](https://app.flagsmith.com/project/56765/environment/RUd7npjhPeLvHDsQs4JjQY/experiments/1396) launched on Nov 27 at 5:04 PM Dhaka time. The Cloud API verified 100% enrollment, a 50/50 arm split, accepted request direction **increase** and submit-error direction **should not increase**.

## 3. Implement the grader instrumentation

1. **Add the preview.** Render the card in the [grader client](client/app/grader/page.tsx) when the resolved flag value is `sample-preview`. Use static fictional content and the same form for both arms.
2. **Resolve and persist assignment.** Initialize the Flagsmith browser SDK with events enabled. Identify each browser with a random ID persisted on the same origin before resolving flags. Render one version per visit. On initialization failure, serve the standard form and record the visit as unmeasured. Exposure data uses the Flagsmith arm key. Rendering uses the flag value.
3. **Record exposure at display.** Read the flag without automatically emitting exposure. After the assigned UI renders, record exposure with `trackExposureEvent` when the common marker becomes visible in the active tab and the SDK confirms enrollment. Put the marker above the preview insertion point in both arms. Save first exposure time per browser identity and experiment run so a reload preserves the deadline.
4. **Track the accepted request.** In the grader's existing submit handler, emit `savoir_grader_audit_accepted` after `/v1/grader/submit` returns a usable report reference and a status of `pending`, `running`, or `completed`. Both a new request accepted with HTTP `202` and a valid cached report returned with HTTP `200` qualify. Check the 10-minute window at response acceptance. Emit before polling or navigation.
5. **Track submission errors.** Emit `savoir_grader_audit_submit_error` for a failed submit request or unusable response within the same window. Local validation and downstream report-processing errors fall outside this metric. A visitor who encounters an error and then successfully retries inside the window can count in both metrics.
6. **Verify delivery.** Use the same SDK identity for exposure and outcomes. Send event names without brand names, domains, tokens, or URLs. Flush buffered events before scripted browser contexts close. Keep audit submission usable if telemetry fails. [Existing grader API route](server/src/routes/grader.routes.ts) · [Flagsmith instrumentation](https://docs.flagsmith.com/experimentation/run-an-experiment)

### 3.1 Build in small increments

- [x] Add the labeled preview beside the shared form. Both widths showed the expected card in treatment and the original form in control.
- [x] Resolve assignment with the route-scoped SDK and persisted browser ID. Both arms retained their identities and assignments on reload.
- [x] Serve the standard form for unavailable or unusable assignments. The form waits for assignment or the seven-second fallback before accepting interaction.
- [x] Record exposure after the shared marker becomes visible in an active tab. An enrolled browser that stayed above the marker sent no exposure.
- [x] Persist the first exposure per environment, experiment, and browser identity. Reload kept the original timestamp and emitted no second exposure.
- [x] Record successful responses on the shared submit path before cached-report navigation or pending-report polling.
- [x] Apply the same 10-minute window to accepted responses and submit errors. The browser checks exercised both sides of the cutoff.
- [x] Check the live event envelopes for the same anonymous identity, arm key, experiment ID, and metric names. Verify that a failed flag request still allows submission.

### 3.2 Verify the existing grader locally

From the repository root, run the client in one PowerShell terminal. Install dependencies with `npm ci` if the local installation is missing.

```powershell
Set-Location client
npm run dev
```

In a second terminal, from the repository root, run the existing checks and grader test against that origin. Use the URL reported by the dev server if it selects a different port.

```powershell
Set-Location client
npm run typecheck
$env:PLAYWRIGHT_BASE_URL = 'http://127.0.0.1:3000'
npm run test:e2e -- grader.spec.ts
```

The existing grader test verifies the form and polling behavior. Add the experiment-specific assertions below as part of the implementation, then rerun the grader coverage. [Client scripts](client/package.json) · [Grader browser test](client/tests/browser/grader.spec.ts)

## 4. Pass the smoke tests

Extend the [existing Playwright grader test pattern](client/tests/browser/grader.spec.ts). Intercept Savoir's CSRF, grader submit, and report polling requests with local fixtures. Leave Flagsmith requests and event ingestion live. The repository's Windows [Playwright configuration](client/playwright.config.ts) uses Microsoft Edge.

| Check | Expected evidence |
| --- | --- |
| A and B render on desktop and mobile | A keeps the existing layout. B displays the example card. The same form submits in both. |
| Visitor leaves above the marker | Zero exposures. |
| Visitor reaches the marker and leaves | One exposed identity and zero accepted requests. |
| New and cached successful responses | One accepted identity in the assigned arm. Exposure precedes the conversion event. |
| HTTP error or unusable response | One identity with a submit error and zero accepted requests for that attempt. |
| Reload and repeat submissions | Same identity and arm, same first exposure time, at most one unique conversion per metric. |
| Response accepted just before and just after the cutoff | The earlier response qualifies. The later response remains outside the metric. Both follow the normal audit flow. |
| Flagsmith initialization failure | Standard form stays usable. No experiment exposure is recorded. |

**Launch gate.** Confirm real SDK event delivery and attributed smoke activity in Flagsmith. Dashboard statistics can remain at **Collecting data** for a small cohort. Verify the chosen demo origin and grader fixtures before switching the build to the measured environment. [Experiment analysis](https://docs.flagsmith.com/experimentation/analyse-an-experiment)

### 4.1 Prepare fixtures and inspect each event

- [x] Intercept the public estimate, CSRF, grader submit, and report reads for the local Savoir origin. Leave Flagsmith live except in the explicit assignment-failure case.
- [x] Return HTTP `202` with an accepted pending audit fixture and exercise the polling branch.
- [x] Return HTTP `200` with an accepted cached report fixture and exercise navigation to the report route.
- [x] Exercise HTTP `503`, a response missing its report reference, and both sides of the cutoff. Set the local first-exposure timestamp near the cutoff while the live SDK kept using real time.
- [x] Match browser events to identity, arm, and experiment before confirming ingestion. The test counted each distinct event once when the SDK retried an identical payload.
- [x] Refresh the Smoke experiment's exposures and results and confirm per-arm attribution.

### 4.2 Smoke QA evidence

On Nov 27, 2026, Playwright with Microsoft Edge passed eight browser scenarios against [Smoke experiment 1384](https://app.flagsmith.com/project/56765/environment/AKfgXv7VkMQMHsMb3kfzcP/experiments/1384). The fresh control and cached treatment cases preserved identity, arm, and first exposure across reload. The within-window request sent one accepted event. The late request still opened the audit flow and sent only the exposure. One treatment identity sent two error events for two failed attempts and counted once in Flagsmith's Occurrence metric. The exposure-only visitor sent no conversion. The above-marker visit and the failed Flagsmith lookup sent no experiment events. The existing two grader browser tests, client typecheck, and targeted lint also passed.

| Flagsmith snapshot · Nov 27, 4:58 PM Dhaka time | Control | Sample preview |
| --- | ---: | ---: |
| Unique exposed identities | 4 | 4 |
| Unique identities with an accepted audit request | 2 | 1 |
| Unique identities with a submit error | 0 | 1 |

The cumulative exposure counts include two earlier diagnostic visits. All three accepted identities and the one error identity reconcile with the eight-case browser run by arm. Flagsmith reported zero excluded identities and withheld statistical inference at this sample size. This passes the Smoke instrumentation gate. The measured experiment is pending, and these smoke counts are excluded from its results.

## 5. Execute the fixed synthetic run

1. **Save the run manifest.** Record the run ID, commit, Flagsmith experiment, fixture version, seed, planned cohort size, concurrency, and enrollment cutoff. Generate IDs independently of behavioral draws.
2. **Visit `/grader` once for each of the 600 scheduled identities.** Use a fresh browser context per visitor and bounded concurrency. Flagsmith assigns the arm. Keep non-submitters and failed visits in the ledger. Avoid per-arm top-ups and seed changes after observing results.
3. **Drive the visible form.** Draw a profile before opening each page. Every visitor has the same profile probabilities. Use the normal UI to fill and submit the form, with identical fixture behavior in both arms.

   | Scripted profile | Probability | Behavior |
   | --- | ---: | --- |
   | Ready to audit | 20% | Submit in either arm. |
   | Needs to see the output | 10% | Submit only after seeing the labeled sample report. |
   | Browsing | 70% | Leave after exposure without submitting. |

4. **Record what happened.** For each visitor, record the synthetic ID, profile, arm, exposure status, fixture outcome, and event-delivery status. The model implies roughly **20% control versus 30% treatment** under reliable delivery. Use observed counts from the dashboard for the result.
5. **Close and reconcile.** Stop enrollment after the scheduled cohort. Allow the last 10-minute window and event delivery to settle. Refresh the dashboard, capture its **As of** timestamp, and reconcile unique exposures and conversions against the ledger. If a blocking defect invalidates the run, preserve its record and use a fresh experiment after fixing the defect. [Track 01 scripted traffic rules](https://www.wemakedevs.org/hackathons/flagsmith) · [Flagsmith results and refresh behavior](https://docs.flagsmith.com/experimentation/analyse-an-experiment)

### 5.1 Runner sequence and evidence

**Measured run manifest** — Run `24eca9c5-33cf-4666-9d74-3c64b8952fc9`, commit `9f4edfe5731ce5e36030a877867e7caafb9055f5`, seed `savoir-track01-measured-v1`, fixture version 1, three concurrent browser contexts. The 600 scheduled profiles are 132 ready, 44 needs-preview, and 424 browsing. The full schedule is in the local runner manifest. The Measured key was supplied to the local app process on port 3063. The default local key still points at Smoke.

**Measured verification** — All 600 scheduled identities completed once without runner failures. Flagsmith's post-cutoff snapshot matched the ledger with 296 control exposures and 63 accepted requests, and 304 preview exposures and 93 accepted requests. Relative lift was +43.73%, with a 95% credible interval of +3.87% to +83.60%. The +9.31-point absolute lift and zero observed submit errors passed the demo decision rule. The local run directory contains the manifest, ledger, summary, and both Cloud snapshots. See the [completed results record](test.md#results-record-to-complete-after-the-run).

The [Playwright runner](client/scripts/grader-experiment.mjs) creates a fixed schedule of seeded profiles, generates independent anonymous IDs, and opens one browser context per visitor. It checks the expected experiment ID against the live Flagsmith evaluation before exposing the visitor. Savoir's estimate, CSRF, submit, and report polling use local fixtures. The live SDK sends the exposure and conversion events. The runner writes a manifest, per-visitor JSONL ledger, and summary under the ignored `client/test-results/grader-experiment/<run-id>/` directory.

To repeat the Smoke dry run, start the client with the Smoke key, then run from `client/`. Use the tested checkout's commit in the manifest.

```powershell
node scripts/grader-experiment.mjs --experiment 1384 --seed smoke-runner-v1 --visitors 16 --concurrency 3 --origin http://127.0.0.1:3062 --commit (git rev-parse --short HEAD)
```

On Nov 27 at 5:02 PM Dhaka time, the dry run finished all 16 scheduled visits with zero failures. Live ingestion accepted 9 control exposures and 7 preview exposures, with two accepted audits per arm. All three profiles ran, including a visitor who submitted after seeing the sample output. The seed fixes the profile schedule. Fresh identities receive new assignments from Flagsmith on each run. This small Smoke cohort validates the runner.

- [x] Confirm the demo base URL, measured environment, active experiment, and fixture routes together. Check that fixture handling blocks live Savoir audit requests and leaves Flagsmith traffic live.
- [x] Generate the 600-entry visitor schedule before starting. Store the index, synthetic ID, and seeded profile for each entry. Let Flagsmith supply the arm when each browser visits.
- [x] Start the runner with bounded concurrency proven during smoke testing. For each browser, install fixtures, load `/grader`, wait for assignment and the shared marker, and perform the scheduled profile's actions.
- [x] Capture the response outcome when the profile submits. Give every context time to flush telemetry, then close it and write the visitor's ledger row. Record timeouts or assignment failures explicitly and keep their original rows.
- [x] Monitor execution progress, request failures, fallback visits, and batch delivery while the runner is active. If the run becomes unusable, record when it was interrupted and why. Keep the cohort, allocation, and seed fixed when interpreting a completed run.
- [x] After the final context, write the enrollment cutoff and final attribution cutoff. Refresh results after the data settles. Capture per-arm exposures, metric rates, excluded identities, and the dashboard timestamp before ending the experiment.

Suggested ledger fields are `visitor_index`, `synthetic_id`, `profile`, `assigned_arm`, `first_exposure_at`, `submit_outcome`, `submit_response_at`, `event_delivery_status`, and `failure_reason`. Include aggregate evidence and the run manifest in the submission. Keep the per-visitor ledger available for reconciliation.

## 6. Interpret the result and decide

Check data quality first. Require **at least 250 measured exposures per arm**, no sample-ratio-mismatch warning, and an explanation for any quarantined identities, missing events, or discrepancy between the ledger and the dashboard. An unexplained discrepancy blocks interpretation. [Flagsmith statistics glossary](https://docs.flagsmith.com/experimentation/statistics)

| Observed result | Decision |
| --- | --- |
| Data quality passes, absolute lift is at least **+5 percentage points**, the 95% credible interval for relative lift is entirely above zero, and B's error rate is at most **2 points** above A's | The pipeline recovered the modeled effect. Demonstrate rollout in the demo environment. |
| Data quality passes but the interval overlaps zero or the observed lift misses the target | Report the observed result and retain the control. |
| Data quality fails or the guardrail exceeds its limit | Document the failure and investigate before demonstrating rollout. |

Complete the [results record](test.md#results-record-to-complete-after-the-run) with exposures, accepted requests, submission errors, and rates by arm. Report absolute lift in percentage points, relative lift in percent, Flagsmith's interval and win probability, and the decision. For illustration, 60/300 versus 90/300 is **20% versus 30%**, or **+10 percentage points** and **+50% relative lift**. The interval above zero assesses the direction of the modeled difference. The +5-point threshold applies to the observed difference. A synthetic pass validates this measurement path under the scripted behavior model. A production decision requires a separately planned human experiment.

### 6.1 Reconcile and calculate in order

1. Count scheduled, attempted, and exposed visitors. Explain any gap from the 600 scheduled cases and list the count of unmeasured fallback visits.
2. Compare unique ledger exposures with Flagsmith by arm, then check sample ratio mismatch and quarantines. Investigate mismatches before comparing conversion rates.
3. For each arm, divide unique accepted identities by unique exposures. Calculate the guardrail using unique submit-error identities over the same exposure denominator.
4. Subtract A's conversion rate from B's for absolute lift. Divide that difference by A's rate for relative lift when A's rate is nonzero. Copy the Flagsmith credible interval and win probability with the dashboard timestamp.
5. Apply the decision table once to the finished run. When error counts are sparse, give the observed counts and rates. Keep conclusions about this demo's submission behavior within the scripted population and fixture.

## 7. Deliver the submission

| Dhaka time | Suggested owners | Deliverable |
| --- | --- | --- |
| Nov 27 | Sabbir Hossain and Md. Abu Nayem | Enable both warehouses, freeze the design, and implement the card and event tracking. |
| Nov 28 | Md. Abu Nayem and Mujahidul Islam | Finish smoke tests, run the cohort, and reconcile events against the dashboard. |
| Nov 29 by 5:00 PM | All three | Complete the results record, verify reproduction steps, and record the demo. |
| Nov 29 by 7:30 PM | Sabbir Hossain | Submit the public GitHub repository, README, and short demo video before the 8:30 PM deadline. |

In the demo, show the two variants, a submission through the form, and the Flagsmith allocation and results. Label the evidence **scripted browser traffic with a fixture audit backend** and describe how the profiles generate the modeled effect. If the decision permits demo rollout, end the measured experiment after capturing the results, set the flag to `sample-preview` in the demo environment, verify it in a fresh browser, and restore `standard` to demonstrate rollback. The README should document setup, Flagsmith configuration, the exact runner command once implemented, the commit and seed, and the observed decision. [Submission rules](https://www.wemakedevs.org/hackathons/flagsmith/rules) · [Official schedule](https://www.wemakedevs.org/hackathons/flagsmith/schedule)

### 7.1 Final submission checklist

- [ ] Open the README from the public repo and follow its setup and runner steps from a clean checkout.
- [x] Verify the README links to the experiment design and observed result. Include the measured split, counts, decision, and run metadata with an explanation of the scripted behavior.
- [x] Record the demo in order. Show the product problem and the two versions, submit the form, show the actual Flagsmith data, then explain the decision and demonstrate rollout only if it passed.
- [ ] Check that the repo and video both open without team access. Submit before the deadline and verify the dashboard acknowledges the submission.
