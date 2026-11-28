# Savoir · Track 01 A/B test

**Experiment** — Does a sample audit report preview help visitors start a Savoir AI Search Grader audit?  
**Status** — Flagsmith froze the 600-visitor measured run as final. Both per-arm counts match the runner ledger.  
**Submission deadline** — Sunday, November 29, 2026, 8:30 PM Dhaka time (GMT+6).

## 1. Product question and hypothesis

Savoir's public [AI Search Grader](client/app/grader/page.tsx) asks visitors for a brand and domain before it can generate a report on AI search visibility. A visitor deciding whether to enter those details can read what the grader does, but cannot yet see what the output looks like. A compact example could make the value of running an audit easier to judge.

**Hypothesis.** Among eligible browser identities exposed to the grader form during the experiment, showing a compact sample report preview will increase the share with an accepted audit request within **10 minutes of first exposure** by at least **5 percentage points** compared with the existing form. The proposed mechanism is reduced uncertainty about what the report contains. The effect includes any extra scrolling or distraction introduced by the preview.

An accepted audit request is a stronger outcome than a CTA click because the visitor entered the required information and the application accepted the request. Audit completion, report usefulness, sign-ups, and revenue are downstream outcomes. They are outside this experiment's decision.

## 2. One change and one primary metric

| Setting | Proposed design |
| --- | --- |
| Control A | The existing `/grader` page and form. Flagsmith's reserved `control` arm uses the default flag value `standard`. |
| Treatment B | The same page with a small, read-only **Example audit report** card directly above the form. It shows fictional examples of two current report outputs, **AI visibility** and **citation sources**, with a visible **Sample data** label. The explicit variation key and flag value are `sample-preview`. |
| Held constant | Fields, validation, copy outside the preview, CTA label and styling, API behavior, and report flow. The preview adds no new button, autofill, or API request. |
| Flagsmith setup | Enabled multivariate flag `savoir_grader_report_preview`. Experiment **Grader report preview and audit requests** in a dedicated synthetic environment. Set experiment rollout to 100% of that isolated environment and set the variation split to 50% A and 50% B. |
| Unit and eligibility | One anonymous browser identity, enrolled when it first sees the grader form section during the run. Use a random ID persisted for the same browser on that origin. Reloads and repeat visits retain the same ID and arm. |
| Primary metric | **Accepted audit request rate**. Flagsmith `Occurrence`, higher is better, event `savoir_grader_audit_accepted`. Divide unique exposed identities with at least one qualifying accepted request by unique exposed identities in their arm. Visitors who leave without submitting stay in the denominator. |
| Guardrail | **Submission error rate**. Flagsmith `Occurrence`, lower is better, event `savoir_grader_audit_submit_error`, expected direction should not increase. Divide exposed identities with at least one failed submit API request by all exposed identities in their arm. Review raw error counts alongside the rate, especially when events are rare. |

Use **percentage points** for the product target. Moving from 20% to 25% is **+5 percentage points** and **+25% relative lift**. [Create a Flagsmith experiment](https://docs.flagsmith.com/experimentation/create-an-experiment) · [Create a metric](https://docs.flagsmith.com/experimentation/create-metrics)

### Baseline and measured run gates

- **Treatment content.** Use the fixed **Example audit report** and **Sample data** copy in the [execution plan's baseline section](Savoir%20Track%2001%20A-B%20test%20execution%20plan.md#11-record-the-baseline). It shows AI Visibility Rate and Domain Citation Rate for the fictional Northstar Desk brand. The section adds no tab stops.
- **Start.** Run after the smoke environment shows attributed exposure and accepted-request events. Confirm the isolated measured warehouse is connected, the 50/50 experiment is active, the demo build uses its client environment key, and the fixture intercepts Savoir requests. Record the app commit, fixture version, seed, and 600 scheduled identities before the first measured visit.
- **Cutoff.** Stop opening browser contexts when the fixed 600 scheduled visits have been attempted. Measure from first exposure through 10 minutes for each identity. An accepted response must occur after exposure and at or before that identity's cutoff. Wait for the final identity's window and event delivery to settle before capturing the dashboard.
- **Interpretation.** Require at least 250 exposures per arm, no sample-ratio-mismatch warning, and reconciliation of the dashboard with the run ledger. Demo rollout requires observed lift of at least +5 percentage points, a 95% credible interval for relative lift entirely above zero, and a treatment submit-error rate at most 2 points above control. This evaluates the scripted measurement path. A real visitor effect requires a separate human experiment.
- **Track 01 fit.** The hypothesis tests one change on an existing product screen. Flagsmith assigns variants and attributes outcomes emitted by the grader. The demo should show both versions, an actual UI submission with the fixture backend, the observed per-arm counts, and an explanation of the modeled traffic and decision. [Track 01 and judging criteria](https://www.wemakedevs.org/hackathons/flagsmith)

## 3. How the app produces the evidence

1. **Connect the warehouse first.** Enable the managed warehouse in both the measured and smoke Flagsmith Cloud environments. Use **Send your first event** in both, and wait for **Connected** before creating the experiments. The first event can take hours to appear. Verify experiment exposure and conversion in the separate smoke environment. Put only the client environment key in the browser configuration. [Connect a warehouse](https://docs.flagsmith.com/experimentation/connect-a-warehouse)
2. **Resolve the assignment in `/grader`.** Initialize the browser SDK `@flagsmith/flagsmith` with `enableEvents: true` and identify the visitor before reading the flag. Use the flag's value to render the page and its variant key for attribution. The initial render must avoid showing one arm and switching to the other while the visitor fills out the form. If Flagsmith is unavailable or the response is unusable, serve the usable control and leave that visit out of the measured cohort. Record assignment failures in run diagnostics. [SDK setup and minimum versions](https://docs.flagsmith.com/experimentation/run-an-experiment)
3. **Record exposure at display.** Read the resolved flag with `getAllFlags()[key]`, which does not emit an exposure. After the assigned UI renders and the shared section anchor becomes visible in the active tab, check `flag.experiment?.inExperiment` and call `trackExposureEvent(key, { value: flag.variant })`. Place the anchor before the preview insertion point in both arms so the added card cannot push the eligibility marker below the fold. Persist first exposure time per browser identity and experiment run so a refresh cannot reset the conversion window. Keep the assignment and allocation fixed throughout the run. [Flagsmith exposure instrumentation](https://docs.flagsmith.com/experimentation/run-an-experiment)
4. **Emit the outcome in the existing submit handler.** In [the grader client](client/app/grader/page.tsx), call `trackEvent('savoir_grader_audit_accepted')` after a successful `POST /v1/grader/submit` returns a usable report reference with status `pending`, `running`, or `completed`. A cached report returned successfully counts as an accepted request. Emit from the shared success path before polling or navigation. An invalid form, button press without acceptance, failed API call, or response with a failed report status does not count. Emit the guardrail event for a failed submit API request or unusable submit response, excluding local form validation and downstream polling errors. The API already returns 200 for cached results and 202 for a new audit. [Grader route](server/src/routes/grader.routes.ts)
5. **Keep attribution consistent.** Use the same Flagsmith SDK identity for both events and apply the 10-minute limit in the application. Flagsmith matches occurrence events after exposure. Send the event name without brand names, entered domains, report tokens, or URLs. Flush buffered events before short-lived browser contexts close and verify delivery with the smoke run. A telemetry failure must leave the audit flow usable. [Event delivery and attribution](https://docs.flagsmith.com/experimentation/run-an-experiment)

### Acceptance checks before the measured run

- A and B render as designed on desktop and mobile. They use the same form and can both reach success. A reload preserves the arm, and a visit that never sees the grader form section produces no exposure.
- A valid accepted response sends an outcome after exposure under the same identity. Repeats count as one conversion. A failure sends the guardrail only, and an event outside the 10-minute window is excluded.
- Network inspection shows Flagsmith events leaving the browser, and the smoke experiment's Exposures panel and metric counts reflect the intended events after processing. Confirm both arms, including an exposed non-converter.
- A missing or failed Flagsmith setup falls back to the existing grader without creating an experiment exposure. Fixture responses and telemetry work on the chosen demo origin before the full run starts.

## 4. Run the experiment with scripted browser traffic

Track 01 explicitly allows simulated users. The run exercises real page code, Flagsmith assignment, app-generated telemetry, warehouse ingestion, and the Flagsmith results dashboard. The recorded behavior is **synthetic**, and its simulated effect follows from the stated behavior model. [Track 01 rules and judging](https://www.wemakedevs.org/hackathons/flagsmith)

1. **Prepare a repeatable run.** Use Playwright and the API interception pattern in the [existing grader browser tests](client/tests/browser/grader.spec.ts). Run the real `/grader` page with a fresh browser context per visitor, the synthetic Flagsmith environment, and a mocked grader backend in the browser. Stub the grader response with the same valid fixture behavior in both arms. Leave Flagsmith requests and events live. Before starting, verify the base URL points at the demo build and confirm that grader requests resolve to the fixture. This lets the app submit and process an accepted response without spending audit-provider credits or crawling live sites.
2. **Freeze inputs before collecting data.** Plan for **600 unique scripted visitors** in one measured run, with assignment determined entirely by Flagsmith. Record the app commit, run ID, seed, fixture version, and environment. Generate visitor IDs independently of behavior draws. Give every scheduled visitor one attempt at entering the page, with bounded concurrency and no per-arm top-ups or seed changes based on outcomes.
3. **Drive the UI with an explicit behavior model.** Draw a profile before opening each page. Use the same profile probabilities for every visitor. The browser driver responds to visible UI so the app itself produces all exposures and conversion events.

   | Profile | Expected share | Browser action |
   | --- | ---: | --- |
   | Ready to audit | 20% | Fill the form with fixture inputs and submit in either arm. |
   | Needs to see the output | 10% | Submit only if the visible sample card contains the example output. Otherwise, leave after exposure. |
   | Browsing | 70% | Leave after exposure without submitting. |

   Under reliable delivery, the model implies roughly **20% A vs 30% B**. This is a deliberately modeled signal for validating the pipeline. Report the observed dashboard counts, which may differ due to assignment and the seeded profile draw.

4. **Collect and reconcile.** Keep a local run ledger with the synthetic visitor ID, resolved arm, exposure status, fixture outcome, and event delivery status. Keep exposed non-submitters in the ledger. Once the fixed run finishes, allow the final 10-minute window to close, let events land, then refresh the dashboard and record its **As of** timestamp. Compare unique exposures and accepted outcomes by arm with the ledger. Report any differences and their cause before claiming a usable run. [Flagsmith results and refresh behavior](https://docs.flagsmith.com/experimentation/analyse-an-experiment)

If a blocking defect invalidates the run, record the defect and use a new isolated experiment after the fix. Preserve the original run record. Any voluntary human pilot belongs in a separate environment and requires its own protocol and sample plan.

## 5. How to read and report the result

**Start with data quality.** Expect an approximately even split, with at least **250 measured exposures per arm** as a run-quality floor. Check for Flagsmith's sample ratio mismatch warning and for unexplained quarantined identities, missing events, or variant-specific failures. An unexplained discrepancy blocks interpretation. Flagsmith may show **Collecting data** below 50 identities or 5 conversions per arm for an occurrence metric. Those are dashboard reporting thresholds. The 600-visitor run checks a modeled 10-point signal and is too small to reliably detect a 5-point product effect near a 20% baseline. [Flagsmith statistics and diagnostics](https://docs.flagsmith.com/experimentation/statistics)

**Calculate and explain the effect.** Report both numerators and denominators. Absolute lift is `100 × (rate B − rate A)` in percentage points when rates are fractions. Relative lift is `100 × (rate B − rate A) / rate A` as a percent. When A's rate is zero, report absolute lift and mark relative lift undefined. Flagsmith's 95% credible interval describes uncertainty in its estimated lift. Win probability estimates the chance B beats A for this run's modeled population. It answers a different question from whether the effect reaches the 5-point target. [Flagsmith results](https://docs.flagsmith.com/experimentation/analyse-an-experiment)

**Apply the decision rule once at the end.** For the demo, call the modeled improvement recovered if data quality passes, observed absolute lift is at least **+5 points**, the **95% credible interval for relative lift is above zero**, and B's observed submission error rate is no more than **2 points greater** than A's. A pass shows that the experiment can recover the scripted signal and supports showing the rollout in the demo environment. If data quality fails, fix the instrumentation. If the interval crosses zero or the lift falls below the target, report that outcome and keep the control. If the guardrail exceeds its limit, inspect the failure path before any demo rollout. Sparse guardrail counts support only a descriptive statement about observed errors. A synthetic run alone cannot support a production rollout or a claim about real visitor behavior.

### Results record to complete after the run

| Observed measure | A · Control | B · Sample preview |
| --- | ---: | ---: |
| Unique Flagsmith exposures | 296 | 304 |
| Unique identities with an accepted audit request | 63 | 93 |
| Accepted audit request rate | 21.28% | 30.59% |
| Identities with a submission error and their rate | 0 (0.00%) | 0 (0.00%) |

| Run record | Observed value |
| --- | --- |
| Run ID, seed, app commit, Flagsmith experiment | `24eca9c5-33cf-4666-9d74-3c64b8952fc9` · `savoir-track01-measured-v1` · `9f4edfe5731ce5e36030a877867e7caafb9055f5` · [Measured 1396](https://app.flagsmith.com/project/56765/environment/RUd7npjhPeLvHDsQs4JjQY/experiments/1396) |
| Enrolment cutoff, final conversion cutoff, and dashboard As of time | Nov 27, 2026, Dhaka time. Last exposure 5:21:15 PM, runner finished 5:21:25 PM, last attribution cutoff 5:31:15 PM, final snapshot 5:51:04 PM. [Final Flagsmith export](docs/track-01/flagsmith-final.json) |
| Absolute lift in percentage points and relative lift in percent | +9.31 percentage points · +43.73% relative |
| Flagsmith 95% credible interval and chance B beats control | +3.87% to +83.60% relative lift · 98.42% chance B beats control in this synthetic run |
| Split, sample ratio mismatch, quarantines, and ledger reconciliation | 49.33% A / 50.67% B. No mismatch warning in the API snapshot and zero excluded identities. The 600 unique exposures and 156 accepted requests match the ledger exactly by arm. Zero runner failures. |
| Decision and what the scripted run demonstrates | Passed the predeclared demo rule. The observed lift exceeded +5 points, the interval was above zero, and the observed error difference was 0 points. Eligible for a demo-environment rollout. |

All 132 ready visitors submitted successfully across both arms. Among the 44 visitors scripted to need the preview, the 24 assigned to treatment also submitted. The 20 assigned to control left after exposure. The 424 browsing visitors left after exposure. The run shows that the browser instrumentation and Flagsmith recovered the effect modeled in the scripted behavior. The zero guardrail count describes this fixture-backed run. Human traffic would be needed to estimate a customer effect.

The **+9.31-point** observed difference breaks down into **7.895 points** from the 24 preview-dependent submissions in treatment and **1.414 points** from the different share of ready visitors assigned to each arm (69/304 versus 63/296). This explains where the signal came from and why the observed gap differs from the modeled 10-point expectation.

### Variant-blind validation

We repeated the same grader flow and Flagsmith split in a fresh synthetic environment. The seed scheduled **35 ready** and **125 browsing** visitors before assignment. Ready visitors always submitted through the UI and browsing visitors left after seeing their variant. Neither profile changed its action based on the preview.

| Variant | Exposed | Accepted | Acceptance rate |
| --- | ---: | ---: | ---: |
| Control | 83 | 17 | 20.48% |
| Sample preview | 77 | 18 | 23.38% |

The **+2.89 percentage-point** gap came from the different shares of ready visitors in the two arms. Flagsmith's 95% credible interval was **−53.15% to +81.42% relative lift**, and the chance to beat control was **65.97%**. The result was inconclusive. All 160 browser visits completed with zero failures. Flagsmith's final counts matched every exposure and submission in the ledger by arm. This checks that attribution follows the app events when the model gives the preview no advantage.

[Frozen validation snapshot and anonymized ledger](docs/track-01/variant-blind-validation.json) · [Run and verification commands](README.md#verify-the-evidence-locally)

## 6. Demo, ownership, and submission

Use a short demo to connect the product question to the evidence. Show the existing form beside the preview, then a normal browser submission. Show the multivariate flag, 50/50 split, incoming exposures, and the primary dashboard metric with per-arm counts. Say **scripted traffic with a fixture audit backend** on screen and explain how the simulated profiles influence the outcome. Show the actual decision. After the measured run is final, a successful demo can end the experiment and set the same flag's default to `sample-preview` in the demo environment. Open a fresh browser to confirm the preview, then set the value back to `standard` to show rollback. [Flagsmith rollout after an experiment](https://docs.flagsmith.com/experimentation/analyse-an-experiment)

| Dhaka time | Suggested owner | Deliverable |
| --- | --- | --- |
| Nov 27 | Sabbir Hossain + Md. Abu Nayem | Enable the warehouse, freeze the design, and instrument the grader variants. |
| Nov 28 | Md. Abu Nayem + Mujahidul Islam | Verify both arms and event delivery, then run the fixed browser cohort and reconcile it with Flagsmith. |
| Nov 29 by 5:00 PM | All three | Fill in the observed results, verify the reproduction steps, and record the demo. |
| Nov 29 by 7:30 PM | Sabbir Hossain | Submit the public GitHub repo, README, and short demo video with a one-hour buffer before the official 8:30 PM close. |

The submission README should show how to configure the flag, warehouse and metrics, run the app and scripted traffic, and reproduce the observed results. Include the commit and seed, the dashboard evidence with its timestamp, and the decision. This gives judges a direct line from the hypothesis to the UI, the app event, and the result. [Official submission rules](https://www.wemakedevs.org/hackathons/flagsmith/rules) · [Official schedule](https://www.wemakedevs.org/hackathons/flagsmith/schedule)
