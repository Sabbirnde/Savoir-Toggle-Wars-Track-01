"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Minus } from "lucide-react";
import { api } from "../lib/api";
import type { MeterPlan } from "../lib/landing-server";
import { DEFAULT_METER_PLANS } from "../lib/pricing-catalog";
import styles from "./customer-meter.module.css";

type Plan = MeterPlan;
const segments = [
  ["individual_brand", "Individual Brands"],
  ["agency_company", "Agencies & Companies"],
] as const;
const cadence = {
  monthly: "per month",
  one_time: "one-time pass",
  free_acquisition: "free acquisition",
};

const FEATURED_SLUGS = new Set([
  "brand-starter",
  "brand-growth",
  "brand-pro",
  "brand-scale",
  "agency-lite",
  "agency-team",
  "agency-growth",
  "agency-enterprise-plus",
]);

const HIGHLIGHT_SLUGS = new Set(["brand-pro", "agency-growth"]);
const DARK_SLUGS = new Set(["brand-scale", "agency-enterprise-plus"]);

function formatPrice(plan: Plan, annual = false) {
  const raw = Number(plan.price);
  const amount =
    annual && plan.cadence === "monthly" && raw > 0
      ? Math.round(raw * 0.8)
      : raw;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: plan.currency,
    currencyDisplay: "code",
  }).format(amount);
}

function annualSavings(plan: Plan) {
  const raw = Number(plan.price);
  if (plan.cadence !== "monthly" || raw <= 0) return null;
  const saved = Math.round(raw * 12 * 0.2);
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: plan.currency,
    currencyDisplay: "code",
    maximumFractionDigits: 0,
  }).format(saved);
}

function splitLabel(label: string) {
  const [title, note] = label.split(" · ");
  return { title, note: note ?? "" };
}

export function PublishedPricing({
  initialPlans = null,
}: {
  initialPlans?: Plan[] | null;
} = {}) {
  const [active, setActive] = useState(0);
  const [plans, setPlans] = useState<Plan[] | null>(initialPlans);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [annual, setAnnual] = useState(false);
  const [showAllMatrix, setShowAllMatrix] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onSegment = (e: Event) => {
      const seg = (e as CustomEvent<string>).detail;
      const idx = segments.findIndex(([key]) => key === seg);
      if (idx !== -1) setActive(idx);
    };
    window.addEventListener("savoir-pricing-segment", onSegment);
    return () => window.removeEventListener("savoir-pricing-segment", onSegment);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api
      .request<Plan[]>("/v1/billing/meter/catalog", {
        signal: controller.signal,
        auth: false,
      })
      .then((next) => {
        setError(false);
        setPlans(next);
      })
      .catch(() => {
        if (!controller.signal.aborted && !initialPlans) {
          setError(false);
          setPlans(DEFAULT_METER_PLANS);
        }
      });
    return () => controller.abort();
  }, [retry, initialPlans]);

  const visible = plans?.filter((p) => p.segment === segments[active][0]);
  const featured =
    visible && visible.length > 4
      ? visible.filter((p) => FEATURED_SLUGS.has(p.slug))
      : visible;
  const cardPlans = featured && featured.length > 0 ? featured : visible;
  const matrixPlans = showAllMatrix ? visible : cardPlans;
  const additionalPlans =
    visible && visible.length > 4
      ? visible.filter((p) => !FEATURED_SLUGS.has(p.slug))
      : [];
  const startingText =
    segments[active][0] === "individual_brand"
      ? annual
        ? "Free preview ($0) · Paid plans from USD 7.00/mo billed annually · One-time pass USD 5.00"
        : "Free preview ($0) · Paid plans from USD 9.00/mo · One-time pass USD 5.00"
      : annual
        ? "Starting at USD 39.00/mo billed annually · Agency plans from USD 79.00/mo"
        : "Starting at USD 49.00/mo · Agency plans from USD 99.00/mo";

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-title"
      className={`section wrap ${styles.pricing} ${styles.embedded}`}
    >
      <div className={styles.pricingHeader}>
        <span className="eyebrow">Plans &amp; Pricing</span>
        <h2 id="pricing-title">Choose a plan that fits your team.</h2>
        <p className={styles.intro}>
          Compare monitoring credits, website audits, content tools, and feature
          readiness for individual brands, agencies, and companies.
        </p>
        <div role="tablist" aria-label="Customer type" className={styles.tabs}>
          {segments.map(([segment, label], i) => (
            <button
              key={segment}
              ref={(n) => {
                tabs.current[i] = n;
              }}
              role="tab"
              id={"tab-" + segment}
              aria-controls={"plans-" + segment}
              aria-selected={active === i}
              tabIndex={active === i ? 0 : -1}
              onClick={() => {
                setActive(i);
              }}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
                  return;
                e.preventDefault();
                const target = e.key === "Home" ? 0 : e.key === "End" ? 1 : 1 - i;
                setActive(target);
                tabs.current[target]?.focus();
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={styles.billingToggle} role="group" aria-label="Billing interval">
          <button
            type="button"
            className={!annual ? styles.billingActive : ""}
            aria-pressed={!annual}
            onClick={() => setAnnual(false)}
          >
            Monthly
          </button>
          <button
            type="button"
            className={annual ? styles.billingActive : ""}
            aria-pressed={annual}
            onClick={() => setAnnual(true)}
          >
            Annual <span className={styles.savePill}>Save 20%</span>
          </button>
        </div>
        <p className={styles.startingBanner}>{startingText}</p>
      </div>

      {segments.map(([segment, label], i) => (
        <section
          key={segment}
          role="tabpanel"
          id={"plans-" + segment}
          aria-labelledby={"tab-" + segment}
          hidden={active !== i}
          tabIndex={0}
        >
          {active === i &&
            (error ? (
              <div role="alert" className={styles.empty}>
                Pricing could not be loaded.{" "}
                <button
                  onClick={() => {
                    setError(false);
                    setRetry((n) => n + 1);
                  }}
                >
                  Retry
                </button>
              </div>
            ) : !visible ? (
              <p role="status">Loading published plans…</p>
            ) : !visible.length ? (
              <p role="status" className={styles.empty}>
                No Meter plans are published for {label}.
              </p>
            ) : (
              <>
                {/* 1. 4-Column Flagship Cards (Writesonic-style) */}
                <div className={styles.tierGrid}>
                  {cardPlans?.map((p) => {
                    const { title, note } = splitLabel(p.label);
                    const isHighlight = HIGHLIGHT_SLUGS.has(p.slug);
                    const isDark = DARK_SLUGS.has(p.slug);
                    return (
                      <article
                        key={p.slug}
                        className={[
                          styles.tierCard,
                          isHighlight ? styles.tierHighlight : "",
                          isDark ? styles.tierDark : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        <div className={styles.tierTop}>
                          <div className={styles.tierLabelRow}>
                            <strong className={styles.tierName}>{title}</strong>
                            {isHighlight && (
                              <span className={styles.popularBadge}>
                                Popular
                              </span>
                            )}
                          </div>
                          <div className={styles.tierPrice}>
                            <div className={styles.tierPriceRow}>
                              <strong>{formatPrice(p, annual)}</strong>
                              {annual && annualSavings(p) && (
                                <span className={styles.savePill}>
                                  Save {annualSavings(p)}/yr
                                </span>
                              )}
                            </div>
                            <span className={styles.cadence}>
                              {annual && p.cadence === "monthly" && Number(p.price) > 0
                                ? "per month, billed annually"
                                : cadence[p.cadence]}
                            </span>
                          </div>
                          <p className={styles.tierDesc}>
                            {note
                              ? `${note}. ${p.cycles.toLocaleString()} four-engine cycles & ${p.credits.toLocaleString()} credits.`
                              : `${p.credits.toLocaleString()} monitoring credits · ${p.cycles.toLocaleString()} cycles · v${p.version}`}
                          </p>
                          <Link
                            href="/signup"
                            className={`button ${isDark ? "primary" : isHighlight ? "primary" : "secondary"} ${styles.tierCta}`}
                          >
                            {isDark ? "Book a demo" : "Get started"}{" "}
                            <span aria-hidden="true">↗</span>
                          </Link>
                        </div>

                        <div className={styles.tierSections}>
                          <div className={styles.tierGroup}>
                            <span className={styles.groupTitle}>
                              AI Visibility
                            </span>
                            <ul>
                              <li>
                                <Check size={14} aria-hidden="true" />
                                <span>
                                  {p.cycles.toLocaleString()} four-engine cycles
                                </span>
                              </li>
                              <li>
                                <Check size={14} aria-hidden="true" />
                                <span>
                                  {p.responses.toLocaleString()} AI answers tracked
                                </span>
                              </li>
                              <li>
                                <Check size={14} aria-hidden="true" />
                                <span>
                                  {p.credits.toLocaleString()} weighted credits
                                </span>
                              </li>
                            </ul>
                          </div>

                          <div className={styles.tierGroup}>
                            <span className={styles.groupTitle}>
                              Content &amp; Site Audit
                            </span>
                            <ul>
                              <li>
                                <Check size={14} aria-hidden="true" />
                                <span>
                                  {p.pages.toLocaleString()} crawl pages
                                </span>
                              </li>
                              <li>
                                {p.documents > 0 ? (
                                  <Check size={14} aria-hidden="true" />
                                ) : (
                                  <Minus size={14} aria-hidden="true" />
                                )}
                                <span>
                                  {p.documents} Studio {p.documents === 1 ? "document" : "documents"}
                                </span>
                              </li>
                              <li>
                                {p.scans > 0 ? (
                                  <Check size={14} aria-hidden="true" />
                                ) : (
                                  <Minus size={14} aria-hidden="true" />
                                )}
                                <span>
                                  {p.scans} grader {p.scans === 1 ? "scan" : "scans"} · {p.reviews} {p.reviews === 1 ? "review" : "reviews"}
                                </span>
                              </li>
                            </ul>
                          </div>

                          <div className={styles.tierGroup}>
                            <span className={styles.groupTitle}>
                              Workspace
                            </span>
                            <ul>
                              <li>
                                <Check size={14} aria-hidden="true" />
                                <span>
                                  {p.brands} {p.brands === 1 ? "brand" : "brands"} ·{" "}
                                  {p.seats} {p.seats === 1 ? "seat" : "seats"}
                                </span>
                              </li>
                            </ul>
                          </div>
                        </div>

                        <a href="#compare-plans" className={styles.seeAllLink}>
                          Compare all features ↓
                        </a>
                      </article>
                    );
                  })}
                </div>

                {additionalPlans.length > 0 && (
                  <p className={styles.morePlansNote}>
                    Need a smaller entry tier or higher volume?{" "}
                    <button
                      type="button"
                      className={styles.inlineLinkBtn}
                      onClick={() => {
                        setShowAllMatrix(true);
                        document
                          .getElementById("compare-plans")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      View all {visible.length} {label.toLowerCase()} plans in the comparison table ↓
                    </button>
                  </p>
                )}

                {/* 2. Compare Plans Matrix */}
                <div id="compare-plans" className={styles.compareBlock}>
                  <div className={styles.compareHead}>
                    <div>
                      <h3>Compare plans</h3>
                      <p className={styles.compareSub}>
                        Full AEO &amp; GEO quota and readiness breakdown across{" "}
                        {label.toLowerCase()}.
                      </p>
                    </div>
                    {visible.length > 4 && (
                      <button
                        type="button"
                        className={styles.matrixToggle}
                        onClick={() => setShowAllMatrix((v) => !v)}
                      >
                        {showAllMatrix
                          ? "Show featured 4 tiers"
                          : `Compare all ${visible.length} plans`}
                      </button>
                    )}
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.matrixTable}>
                      <thead>
                        <tr>
                          <th scope="col" className={styles.featureCol}>
                            Features
                          </th>
                          {matrixPlans?.map((p) => {
                            const { title } = splitLabel(p.label);
                            const isHighlight = HIGHLIGHT_SLUGS.has(p.slug);
                            const isDark = DARK_SLUGS.has(p.slug);
                            return (
                              <th
                                key={p.slug}
                                scope="col"
                                className={[
                                  styles.planHeadCol,
                                  isHighlight ? styles.matrixHighlightCol : "",
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                              >
                                <span className={styles.matrixTierName}>
                                  {title}
                                </span>
                                {showAllMatrix && (
                                  <>
                                    <strong className={styles.matrixTierPrice}>
                                      {formatPrice(p, annual)}
                                    </strong>
                                    <span className={styles.matrixTierCadence}>
                                      {annual && p.cadence === "monthly" && Number(p.price) > 0
                                        ? "per mo, billed annually"
                                        : cadence[p.cadence]}
                                    </span>
                                  </>
                                )}
                                <Link
                                  href="/signup"
                                  className={`button ${isDark ? "primary" : "secondary"} ${styles.matrixCta}`}
                                >
                                  {isDark ? "Book a demo" : "Get started"}
                                </Link>
                              </th>
                            );
                          })}
                        </tr>
                      </thead>
                      <tbody>
                        <tr className={styles.categoryRow}>
                          <th scope="rowgroup" colSpan={(matrixPlans?.length ?? 0) + 1}>
                            AI Visibility Tracking
                          </th>
                        </tr>
                        <tr>
                          <th scope="row">4-Engine Cycles</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.cycles.toLocaleString()}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Weighted Credits</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.credits.toLocaleString()}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">AI Responses</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.responses.toLocaleString()}</td>
                          ))}
                        </tr>

                        <tr className={styles.categoryRow}>
                          <th scope="rowgroup" colSpan={(matrixPlans?.length ?? 0) + 1}>
                            Site Audit &amp; Content
                          </th>
                        </tr>
                        <tr>
                          <th scope="row">Crawl Pages</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.pages.toLocaleString()}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Studio Documents</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.documents.toLocaleString()}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Grader Scans</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.scans.toLocaleString()}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Extra Reviews</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.reviews.toLocaleString()}</td>
                          ))}
                        </tr>

                        <tr className={styles.categoryRow}>
                          <th scope="rowgroup" colSpan={(matrixPlans?.length ?? 0) + 1}>
                            Team &amp; Workspace
                          </th>
                        </tr>
                        <tr>
                          <th scope="row">Brands</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.brands}</td>
                          ))}
                        </tr>
                        <tr>
                          <th scope="row">Seats</th>
                          {matrixPlans?.map((p) => (
                            <td key={p.slug}>{p.seats}</td>
                          ))}
                        </tr>

                        <tr className={styles.categoryRow}>
                          <th scope="rowgroup" colSpan={(matrixPlans?.length ?? 0) + 1}>
                            Platform Readiness
                          </th>
                        </tr>
                        {(matrixPlans?.[0]?.features ?? []).map((feat, fIdx) => (
                          <tr key={feat.key}>
                            <th scope="row" className={styles.capRowHead}>
                              {feat.key.replace(/([A-Z])/g, " $1")}
                            </th>
                            {matrixPlans?.map((p) => {
                              const item = p.features[fIdx];
                              const status =
                                item?.access === "off"
                                  ? "Excluded"
                                  : item?.access === "included"
                                    ? "Included"
                                    : "Planned";
                              return (
                                <td key={p.slug}>
                                  <span
                                    className={
                                      item?.access === "included"
                                        ? styles.cellOk
                                        : styles.cellMuted
                                    }
                                  >
                                    {item?.access === "included" ? (
                                      <Check size={14} aria-hidden="true" />
                                    ) : (
                                      <Minus size={14} aria-hidden="true" />
                                    )}
                                    <span>
                                      {status} · {item?.readiness ?? "live"}
                                    </span>
                                  </span>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className={styles.creditFootnote}>
                    1 four-engine cycle = 36 weighted credits (OpenAI 12 · Gemini 20 · Google AI Overview 2 · Google AI Mode 2).
                  </p>
                </div>
              </>
            ))}
        </section>
      ))}
    </section>
  );
}
