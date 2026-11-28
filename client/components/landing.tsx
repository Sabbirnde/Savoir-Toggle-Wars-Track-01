"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, ChevronDown, Globe } from "lucide-react";
import { LandingHeader, LandingFooter } from "./landing-chrome";
import {
  audienceColumns,
  customerOutcomes,
  engines,
  faqs,
  pillars,
  proofSignals,
} from "./landing-content";
import { EngineLogo } from "./landing-icons";
import { AgenticFieldCanvas } from "./landing-ambient";
import {
  AnimatedStat,
  ClosedLoopShowcase,
  FeaturesShowcase,
  HeroShowcase,
  MethodologyRecordShowcase,
  SolutionsShowcase,
} from "./landing-visuals";
import { useReducedMotion, useScrollReveals } from "./use-auto-cycle";
import { WebsiteUpdates } from "./website-updates";
import { PublishedPricing } from "./customer-pricing";
import type { MeterPlan, WebsiteUpdateItem } from "../lib/landing-server";

function trackEvent(name: string, props?: Record<string, string>) {
  void name;
  void props;
  /* Analytics is intentionally disabled until configured. */
}

const HERO_ENGINES = [
  {
    name: "ChatGPT" as const,
    headline: "Boost brand and product visibility in AI buying prompts",
  },
  {
    name: "Gemini" as const,
    headline: "Win cited recommendations that grow brand revenue",
  },
  {
    name: "Google AI Overviews" as const,
    headline: "Capture high-intent product discovery across AI answers",
  },
];

export function Landing({
  focusPricing = false,
  initialPlans = null,
  initialUpdates = null,
}: {
  focusPricing?: boolean;
  initialPlans?: MeterPlan[] | null;
  initialUpdates?: WebsiteUpdateItem[] | null;
} = {}) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const [heroDomain, setHeroDomain] = useState("");
  const [heroEngineIdx, setHeroEngineIdx] = useState(0);
  const reducedMotion = useReducedMotion();
  useScrollReveals(rootRef);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => {
      setHeroEngineIdx((i) => (i + 1) % HERO_ENGINES.length);
    }, 2400);
    return () => clearInterval(id);
  }, [reducedMotion]);

  const activeHeroEngine = HERO_ENGINES[heroEngineIdx];

  function handleDomainAudit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = heroDomain.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    trackEvent("hero_domain_audit_submit");
    router.push(cleaned ? `/grader?domain=${encodeURIComponent(cleaned)}` : "/grader");
  }

  useEffect(() => {
    if (!focusPricing) return;
    document.getElementById("pricing")?.scrollIntoView({ behavior: "auto" });
  }, [focusPricing]);

  return (
    <div ref={rootRef} className="landing">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <LandingHeader
        home
        onThemeToggle={(theme) => trackEvent("theme_toggle", { theme })}
      />
      <main id="main">
        {/* 1. Hero + Perspective Tunnel App Showcase */}
        <section className="hero-band" aria-labelledby="hero-title">
          <AgenticFieldCanvas scope="hero" />
          <div className="wrap hero-center">
            <span className="hero-badge">
              Built for the answer-first web · Evidence-first AEO &amp; GEO
            </span>
            <h1 id="hero-title">
              Own Your Brand’s Presence in{" "}
              <span className="hero-accent">AI Answers</span>
            </h1>
            <p className="hero-lead">
              Increase <strong>brand and product visibility</strong>, close
              citation gaps, and grow <strong>brand revenue</strong> across{" "}
              <span
                className={`inline-engine ${heroEngineIdx === 0 ? "is-active" : ""}`}
              >
                <EngineLogo name="ChatGPT" size={14} /> ChatGPT
              </span>
              ,{" "}
              <span
                className={`inline-engine ${heroEngineIdx === 1 ? "is-active" : ""}`}
              >
                <EngineLogo name="Gemini" size={14} /> Gemini
              </span>
              , and{" "}
              <span
                className={`inline-engine ${heroEngineIdx === 2 ? "is-active" : ""}`}
              >
                <EngineLogo name="Google AI Overviews" size={14} /> Google AI
                Overviews
              </span>
              .
            </p>
            <div className="hero-impact-ticker" aria-live="off">
              <span key={activeHeroEngine.name} className="hero-impact-slide">
                <span className="hero-impact-icon">
                  <EngineLogo name={activeHeroEngine.name} size={15} />
                </span>
                <strong>{activeHeroEngine.name}</strong>
                <span className="hero-impact-sep" aria-hidden="true">
                  ·
                </span>
                <span>{activeHeroEngine.headline}</span>
              </span>
            </div>
            <form
              className="hero-domain-form"
              onSubmit={handleDomainAudit}
              aria-label="Quick brand visibility check"
            >
              <span className="hero-domain-icon" aria-hidden="true">
                <Globe size={16} />
              </span>
              <input
                id="hero-domain-input"
                type="text"
                inputMode="url"
                aria-label="Website domain"
                value={heroDomain}
                onChange={(e) => setHeroDomain(e.target.value)}
                placeholder="Enter your brand domain (e.g. acme.com)"
                autoComplete="off"
              />
              <button type="submit" className="button primary hero-domain-submit">
                Run Free Audit
              </button>
            </form>
            <div className="hero-sub-actions">
              <Link
                href="/grader"
                className="hero-secondary-link"
                onClick={() => trackEvent("hero_secondary_cta_click")}
              >
                Check Your Brand Visibility <span aria-hidden="true">→</span>
              </Link>
              <span aria-hidden="true" className="hero-action-sep">
                ·
              </span>
              <Link
                href="/signup"
                className="hero-secondary-link"
                onClick={() => trackEvent("hero_primary_cta_click")}
              >
                Explore Savoir <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <ul className="hero-trust-strip" aria-label="Platform highlights">
              <li>Verifiable prompt evidence</li>
              <li>No credit card required</li>
              <li>Multi-engine coverage</li>
            </ul>
          </div>

          <HeroShowcase />
          <p className="fine hero-showcase-note wrap">
            Built around verifiable prompt evidence and prioritized actions. No
            guaranteed rankings. Hero charts display illustrative sample data.
          </p>

          <div className="engines-strip wrap" aria-label="AI engines">
            <span className="eyebrow">TRACKING ALL MAJOR AI MODELS</span>
            <div className="engine-list">
              {engines.map((e) => {
                const isLive = e.status === "Integrated";
                return (
                  <div
                    key={e.name}
                    className={
                      isLive ? "engine-pill integrated" : "engine-pill planned"
                    }
                  >
                    <span className="engine-logo-wrap">
                      <EngineLogo name={e.name} size={20} />
                    </span>
                    <strong>{e.name}</strong>
                    <small>
                      {isLive && (
                        <span
                          className="engine-status-dot"
                          aria-hidden="true"
                        />
                      )}
                      {e.status}
                    </small>
                  </div>
                );
              })}
            </div>
            <p className="fine">
              For current engine availability, see the FAQ. No partnership or
              endorsement is implied.
            </p>
          </div>
        </section>

        {/* 2. Proof / Evidence Grid + Audience Strip */}
        <section className="arch-band" aria-labelledby="shift-title">
          <div className="wrap proof-grid">
            <div className="proof-intro">
              <span className="eyebrow">WHY IT MATTERS</span>
              <h2 id="shift-title">
                Search Has Shifted. Visibility Now Lives Inside Answers.
              </h2>
              <p>
                People increasingly discover brands through AI-written responses
                and cited sources. Traditional search rankings alone cannot show
                how models describe you or which domains shape the answer.
              </p>
            </div>
            <div className="proof-cards">
              {proofSignals.map((item, idx) => (
                <article
                  key={item.tag}
                  className="proof-card"
                  data-reveal="pending"
                  style={{ "--i": idx } as CSSProperties}
                >
                  <div className="proof-metric">
                    <strong><AnimatedStat value={item.metric} /></strong>
                    <span className="metric-arrow" aria-hidden="true">
                      <ArrowUp size={13} />
                    </span>
                    <span className="metric-unit">{item.unit}</span>
                  </div>
                  <span className="eyebrow">{item.tag}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <a href={item.href} className="feature-link">
                    {item.cta} →
                  </a>
                </article>
              ))}
            </div>
          </div>

          <div className="wrap audience-wrap">
            <span className="eyebrow center-label">WHO USES SAVOIR</span>
            <div className="audience-grid">
              {audienceColumns.map((col, idx) => (
                <article
                  key={col.team}
                  className="audience-card"
                  data-reveal="pending"
                  style={{ "--i": idx } as CSSProperties}
                >
                  <span className="eyebrow">{col.team}</span>
                  <p>{col.quote}</p>
                  <div className="audience-meta">
                    <strong>{col.role}</strong>
                    <small>{col.focus}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. The Closed Loop */}
        <ClosedLoopShowcase />

        {/* 4. Alternating Features Showcase */}
        <FeaturesShowcase />

        {/* 5. 3-Column Platform Pillars */}
        <section className="arch-band pillars-band" aria-labelledby="pillars-title">
          <div className="wrap">
            <h2 id="pillars-title" className="pillars-heading">
              Built For How AI Engines Discover Brands
            </h2>
            <div className="pillars-grid">
              {pillars.map((pillar, idx) => (
                <article
                  key={pillar.num}
                  className="pillar-card"
                  data-reveal="pending"
                  style={{ "--i": idx } as CSSProperties}
                >
                  <span>{pillar.num}</span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Solutions Vertical Tabs */}
        <SolutionsShowcase />

        {/* 7. Methodology & Data Integrity */}
        <section
          id="methodology"
          className="arch-section wrap"
          aria-labelledby="method-title"
        >
          <div className="method-grid">
            <div>
              <span className="eyebrow">METHODOLOGY</span>
              <h2 id="method-title">Evidence you can inspect.</h2>
              <p>
                Every metric shows its classification, sample size, and reporting
                window. When sample coverage is thin, Savoir labels it plainly
                instead of guessing.
              </p>
              <div className="chips">
                <span>Observed</span>
                <span>Modeled</span>
                <span>Estimated</span>
              </div>
              <h3>What a transparent result includes</h3>
              <ul>
                <li>Captured prompt and full answer text</li>
                <li>Source domain and citation evidence</li>
                <li>Engine, market, and run timestamp</li>
                <li>Before-and-after comparison context</li>
              </ul>
              <h3>Data handling</h3>
              <ul>
                <li>Provider keys stay on the server</li>
                <li>Test requests stay separate from monitoring history</li>
                <li>Provider charges and platform credits are tracked separately</li>
              </ul>
              <p className="fine">
                AI answers vary between runs. Savoir does not guarantee rankings
                or recommendations.
              </p>
            </div>
            <MethodologyRecordShowcase />
          </div>
        </section>

        {/* 8. Combined Pricing */}
        {/* 7.5 Customer Outcomes */}
        <section
          id="outcomes"
          className="arch-band outcomes-band"
          aria-labelledby="outcomes-title"
        >
          <div className="wrap">
            <div className="outcomes-header">
              <span className="eyebrow">CUSTOMER OUTCOMES</span>
              <h2 id="outcomes-title">
                Real results from teams winning AI answers.
              </h2>
              <p>
                See how marketing, SEO, and agency teams turn prompt evidence
                into measurable visibility gains.
              </p>
            </div>
            <div className="outcomes-grid">
              {customerOutcomes.map((item, idx) => (
                <article
                  key={item.company}
                  className="outcome-card"
                  data-reveal="pending"
                  style={{ "--i": idx } as CSSProperties}
                >
                  <div className="outcome-top">
                    <span className="outcome-tag">{item.tag}</span>
                    <div className="outcome-stat">
                      <strong>{item.metric}</strong>
                      <span>{item.metricLabel}</span>
                    </div>
                  </div>
                  <blockquote className="outcome-quote">
                    “{item.quote}”
                  </blockquote>
                  <div className="outcome-meta">
                    <strong>{item.company}</strong>
                    <small>{item.role}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <PublishedPricing initialPlans={initialPlans} />

        {/* 9. Website Updates (hidden automatically when empty) */}
        <WebsiteUpdates initialItems={initialUpdates} />

        {/* 10. 2-Column Split FAQ */}
        <section id="faq" className="arch-section wrap" aria-labelledby="faq-title">
          <div className="faq-split">
            <div className="faq-left">
              <span className="eyebrow">RESOURCES &amp; FAQ</span>
              <h2 id="faq-title">Questions? We Have The Answers.</h2>
              <p>
                Everything you need to know about AEO, GEO, supported AI
                engines, and how Savoir measures brand visibility.
              </p>
              <Link href="/help" className="feature-link">
                Visit Help &amp; Getting Started →
              </Link>
            </div>
            <div className="faq-right">
              {faqs.map(([q, a]) => (
                <details
                  key={q}
                  onToggle={(e) => {
                    if (e.currentTarget.open)
                      trackEvent("faq_open", { question: q });
                  }}
                >
                  <summary>
                    <span>{q}</span>
                    <ChevronDown size={16} className="faq-chevron" aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Final Architectural CTA */}
        <section className="cta-band wrap" aria-labelledby="final-cta-title">
          <div className="cta-box">
            <AgenticFieldCanvas scope="cta" />
            <svg
              className="cta-silhouette"
              viewBox="0 0 600 180"
              aria-hidden="true"
              preserveAspectRatio="xMidYMin slice"
            >
              <path
                d="M 40 180 L 40 72 L 300 10 L 560 72 L 560 180"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                opacity="0.28"
              />
              <path
                d="M 180 120 L 235 88 L 300 120 L 365 88 L 420 120"
                fill="none"
                stroke="#45c493"
                strokeWidth="3"
                opacity="0.32"
              />
            </svg>
            <span className="eyebrow">GET DISCOVERED · GET CITED · GET RECOMMENDED</span>
            <h2 id="final-cta-title">Gain Your Edge In AI Discoverability</h2>
            <p>
              Understand your AI search visibility, uncover citation gaps, and
              make higher-confidence optimization decisions.
            </p>
            <div className="actions cta-actions">
              <Link
                href="/signup"
                className="button primary"
                onClick={() => trackEvent("final_cta_click")}
              >
                Get started with Savoir <span aria-hidden="true">↗</span>
              </Link>
              <Link
                href="/grader"
                className="button secondary"
                onClick={() => trackEvent("final_cta_audit_click")}
              >
                Run Free AI Audit <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter home />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map(([q, a]) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          }),
        }}
      />
    </div>
  );
}
