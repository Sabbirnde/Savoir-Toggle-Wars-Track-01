"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Search,
  Share2,
  Cpu,
  FileCode,
  PenTool,
  TrendingUp,
  Building2,
  Briefcase,
  Wrench,
  Rocket,
  Target,
  Compass,
} from "lucide-react";
import { LandingLogo } from "./landing-logo";
import { EngineLogo } from "./landing-icons";
import { engines } from "./landing-content";

const subscribe = (fn: () => void) => {
  window.addEventListener("savoir-theme", fn);
  return () => window.removeEventListener("savoir-theme", fn);
};

export function LandingHeader({
  home = true,
  onThemeToggle,
}: {
  home?: boolean;
  onThemeToggle?: (theme: "dark" | "light") => void;
}) {
  const [menu, setMenu] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [pricingOpen, setPricingOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const productTimer = useRef<NodeJS.Timeout | null>(null);
  const solutionsTimer = useRef<NodeJS.Timeout | null>(null);
  const pricingTimer = useRef<NodeJS.Timeout | null>(null);
  const prefix = home ? "" : "/";
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

  function closeAllMenus() {
    if (productTimer.current) {
      clearTimeout(productTimer.current);
      productTimer.current = null;
    }
    if (solutionsTimer.current) {
      clearTimeout(solutionsTimer.current);
      solutionsTimer.current = null;
    }
    if (pricingTimer.current) {
      clearTimeout(pricingTimer.current);
      pricingTimer.current = null;
    }
    setProductOpen(false);
    setSolutionsOpen(false);
    setPricingOpen(false);
  }

  useEffect(() => {
    if (!productOpen && !solutionsOpen && !pricingOpen && !menu) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeAllMenus();
        setMenu(false);
      }
    }

    function onPointerDown(e: PointerEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        closeAllMenus();
        setMenu(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [productOpen, solutionsOpen, pricingOpen, menu]);

  useEffect(() => {
    return () => {
      if (productTimer.current) clearTimeout(productTimer.current);
      if (solutionsTimer.current) clearTimeout(solutionsTimer.current);
      if (pricingTimer.current) clearTimeout(pricingTimer.current);
    };
  }, []);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("savoir-theme", next ? "dark" : "light");
    } catch {}
    window.dispatchEvent(new Event("savoir-theme"));
    onThemeToggle?.(next ? "dark" : "light");
  }

  function handleProductMouseEnter() {
    if (productTimer.current) {
      clearTimeout(productTimer.current);
      productTimer.current = null;
    }
    setSolutionsOpen(false);
    setPricingOpen(false);
    setProductOpen(true);
  }

  function handleProductMouseLeave() {
    productTimer.current = setTimeout(() => {
      setProductOpen(false);
    }, 140);
  }

  function handleSolutionsMouseEnter() {
    if (solutionsTimer.current) {
      clearTimeout(solutionsTimer.current);
      solutionsTimer.current = null;
    }
    setProductOpen(false);
    setPricingOpen(false);
    setSolutionsOpen(true);
  }

  function handleSolutionsMouseLeave() {
    solutionsTimer.current = setTimeout(() => {
      setSolutionsOpen(false);
    }, 140);
  }

  function handlePricingMouseEnter() {
    if (pricingTimer.current) {
      clearTimeout(pricingTimer.current);
      pricingTimer.current = null;
    }
    setProductOpen(false);
    setSolutionsOpen(false);
    setPricingOpen(true);
  }

  function handlePricingMouseLeave() {
    pricingTimer.current = setTimeout(() => {
      setPricingOpen(false);
    }, 140);
  }

  function selectPricingSegment(segment: "individual_brand" | "agency_company") {
    setPricingOpen(false);
    setMenu(false);
    window.dispatchEvent(
      new CustomEvent("savoir-pricing-segment", { detail: segment }),
    );
  }

  return (
    <header ref={headerRef} className="landing-header">
      <nav className="wrap nav" aria-label="Main navigation">
        <Link href="/" className="logo">
          <LandingLogo />
        </Link>
        <div id="landing-links" className={"nav-links " + (menu ? "open" : "")}>
          {/* Product Mega Menu Item */}
          <div
            className={`nav-dropdown-item ${productOpen ? "open" : ""}`}
            onMouseEnter={handleProductMouseEnter}
            onMouseLeave={handleProductMouseLeave}
            onFocus={handleProductMouseEnter}
            onBlur={handleProductMouseLeave}
          >
            <a
              href={`${prefix}#product`}
              className="nav-dropdown-trigger"
              aria-expanded={productOpen}
              aria-haspopup="true"
              onClick={(e) => {
                // On mobile tap, toggle dropdown
                if (window.innerWidth <= 768) {
                  e.preventDefault();
                  setProductOpen((v) => !v);
                } else {
                  setMenu(false);
                }
              }}
            >
              Product <ChevronDown size={14} className="dropdown-chevron" />
            </a>

            {productOpen && (
              <div
                className="nav-mega-menu"
                role="region"
                aria-label="Products overview"
              >
                <div className="mega-menu-grid">
                  <div className="mega-menu-col">
                    <span className="mega-col-heading">
                      AEO &amp; GEO Monitoring
                    </span>
                    <a
                      href={`${prefix}#showcase`}
                      className="mega-menu-card"
                      onClick={() => {
                        setProductOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Search size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>AI Visibility Tracking</strong>
                        <p>
                          Track answers and brand presence across ChatGPT,
                          Gemini, and AI Overviews.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#product`}
                      className="mega-menu-card"
                      onClick={() => {
                        setProductOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Share2 size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Citation &amp; Source Graph</strong>
                        <p>
                          Uncover high-authority third-party and owned URLs
                          cited by answer engines.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#showcase`}
                      className="mega-menu-card"
                      onClick={() => {
                        setProductOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Cpu size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Multi-Engine Intelligence</strong>
                        <p>
                          Side-by-side prompt execution and real-time response
                          differentials.
                        </p>
                      </div>
                    </a>
                  </div>

                  <div className="mega-menu-col">
                    <span className="mega-col-heading">
                      Audit &amp; Optimization
                    </span>
                    <a
                      href={`${prefix}#how`}
                      className="mega-menu-card"
                      onClick={() => {
                        setProductOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <FileCode size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Technical &amp; Schema Audit</strong>
                        <p>
                          Inspect crawler access, llms.txt readiness, and
                          structured entity coverage.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#how`}
                      className="mega-menu-card"
                      onClick={() => {
                        setProductOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <PenTool size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Content Studio &amp; Briefs</strong>
                        <p>
                          Generate structured briefs to target missing prompts
                          and recommendation gaps.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#showcase`}
                      className="mega-menu-card"
                      onClick={() => {
                        setProductOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <TrendingUp size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Competitor Benchmarking</strong>
                        <p>
                          Quantify category share of voice and sentiment against
                          direct alternatives.
                        </p>
                      </div>
                    </a>
                  </div>
                </div>

                <div className="mega-menu-footer">
                  <div className="mega-footer-content">
                    <span>
                      Check how major models describe your brand right now.
                    </span>
                  </div>
                  <Link
                    href="/grader"
                    className="mega-footer-link"
                    onClick={() => {
                      setProductOpen(false);
                      setMenu(false);
                    }}
                  >
                    Check Brand Visibility →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Solutions Mega Menu Item */}
          <div
            className={`nav-dropdown-item ${solutionsOpen ? "open" : ""}`}
            onMouseEnter={handleSolutionsMouseEnter}
            onMouseLeave={handleSolutionsMouseLeave}
            onFocus={handleSolutionsMouseEnter}
            onBlur={handleSolutionsMouseLeave}
          >
            <a
              href={`${prefix}#solutions`}
              className="nav-dropdown-trigger"
              aria-expanded={solutionsOpen}
              aria-haspopup="true"
              onClick={(e) => {
                if (window.innerWidth <= 768) {
                  e.preventDefault();
                  setSolutionsOpen((v) => !v);
                } else {
                  setMenu(false);
                }
              }}
            >
              Solutions <ChevronDown size={14} className="dropdown-chevron" />
            </a>

            {solutionsOpen && (
              <div
                className="nav-mega-menu"
                role="region"
                aria-label="Solutions overview"
              >
                <div className="mega-menu-grid">
                  <div className="mega-menu-col">
                    <span className="mega-col-heading">By Audience &amp; Role</span>
                    <a
                      href={`${prefix}#solutions`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Building2 size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Marketing &amp; Demand Gen</strong>
                        <p>
                          Protect brand narrative and earn recommendations in
                          AI answers.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#solutions`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Briefcase size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Agencies &amp; Consultants</strong>
                        <p>
                          Multi-client benchmarking, client share of voice, and
                          evidence-backed reporting.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#solutions`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Wrench size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>SEO &amp; Growth Teams</strong>
                        <p>
                          Pair traditional search data with AI answer citations
                          and technical schema checks.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#solutions`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Rocket size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Startups &amp; Founders</strong>
                        <p>
                          Establish category presence early and displace
                          entrenched incumbents in AI answers.
                        </p>
                      </div>
                    </a>
                  </div>

                  <div className="mega-menu-col">
                    <span className="mega-col-heading">By Goal &amp; Use Case</span>
                    <a
                      href={`${prefix}#how`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Target size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Category Leadership</strong>
                        <p>
                          Be the default recommended brand in high-intent
                          category prompts.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#product`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <Compass size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Digital PR &amp; Citations</strong>
                        <p>
                          Discover third-party publications and review sites
                          most cited by AI engines.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#how`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <FileCode size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Technical AEO &amp; Crawler Health</strong>
                        <p>
                          Audit sitemaps, structured entities, and llms.txt
                          discovery protocols.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#showcase`}
                      className="mega-menu-card"
                      onClick={() => {
                        setSolutionsOpen(false);
                        setMenu(false);
                      }}
                    >
                      <span className="mega-card-icon">
                        <TrendingUp size={18} />
                      </span>
                      <div className="mega-card-body">
                        <strong>Competitor Conquesting</strong>
                        <p>
                          Win recommendations when buyers prompt for
                          alternatives to competitors.
                        </p>
                      </div>
                    </a>
                  </div>
                </div>

                <div className="mega-menu-footer">
                  <div className="mega-footer-content">
                    <span>
                      Discover how leading teams scale AEO and GEO performance.
                    </span>
                  </div>
                  <a
                    href={`${prefix}#solutions`}
                    className="mega-footer-link"
                    onClick={() => {
                      setSolutionsOpen(false);
                      setMenu(false);
                    }}
                  >
                    View Solutions Breakdown →
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Pricing Mega Menu Item */}
          <div
            className={`nav-dropdown-item ${pricingOpen ? "open" : ""}`}
            onMouseEnter={handlePricingMouseEnter}
            onMouseLeave={handlePricingMouseLeave}
            onFocus={handlePricingMouseEnter}
            onBlur={handlePricingMouseLeave}
          >
            <a
              href={`${prefix}#pricing`}
              className="nav-dropdown-trigger"
              aria-expanded={pricingOpen}
              aria-haspopup="true"
              onClick={(e) => {
                if (window.innerWidth <= 768) {
                  e.preventDefault();
                  setPricingOpen((v) => !v);
                } else {
                  setMenu(false);
                }
              }}
            >
              Pricing <ChevronDown size={14} className="dropdown-chevron" />
            </a>

            {pricingOpen && (
              <div
                className="nav-mega-menu pricing-mega-menu"
                role="region"
                aria-label="Pricing overview"
              >
                <div className="mega-menu-grid">
                  {/* Column 1: For Brands */}
                  <div className="mega-menu-col">
                    <span className="mega-col-heading">For Brands</span>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("individual_brand")}
                    >
                      <div className="mega-card-body">
                        <strong>Free Preview · $0</strong>
                        <p>
                          2 four-engine cycles · 72 credits · 10 crawl pages.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("individual_brand")}
                    >
                      <div className="mega-card-body">
                        <strong>Entry Pass · $5</strong>
                        <p>
                          8 cycles · 288 credits · One-time evaluation pass.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("individual_brand")}
                    >
                      <div className="mega-card-body">
                        <strong>Micro to Essential · $9 - $29/mo</strong>
                        <p>
                          26 to 125 cycles · Weekly to lightweight daily tracking.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("individual_brand")}
                    >
                      <div className="mega-card-body">
                        <strong>Starter to Pro · $49 - $99/mo</strong>
                        <p>
                          195 to 435 cycles · Studio docs · Action recommendations.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("individual_brand")}
                    >
                      <div className="mega-card-body">
                        <strong>Business to Scale · $149 - $349/mo</strong>
                        <p>
                          Up to 1,380 cycles · 49.6k credits · Multi-brand analytics.
                        </p>
                      </div>
                    </a>
                  </div>

                  {/* Column 2: For Agencies */}
                  <div className="mega-menu-col">
                    <span className="mega-col-heading">For Agencies</span>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("agency_company")}
                    >
                      <div className="mega-card-body">
                        <strong>Prospecting · $49/mo</strong>
                        <p>
                          150 cycles · 5.4k credits · 2 brands / 2 seats.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("agency_company")}
                    >
                      <div className="mega-card-body">
                        <strong>Agency Lite &amp; Studio · $99 - $149/mo</strong>
                        <p>
                          300 to 530 cycles · Collaborative pitch &amp; client audits.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("agency_company")}
                    >
                      <div className="mega-card-body">
                        <strong>Agency Team &amp; Growth · $199 - $299/mo</strong>
                        <p>
                          740 to 1,140 cycles · Pooled monitoring · 10 brands.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("agency_company")}
                    >
                      <div className="mega-card-body">
                        <strong>Agency Pro &amp; Scale · $499 - $599/mo</strong>
                        <p>
                          Up to 2,190 cycles · 78.8k credits · 25 brands / 12 seats.
                        </p>
                      </div>
                    </a>

                    <a
                      href={`${prefix}#pricing`}
                      className="mega-menu-card"
                      onClick={() => selectPricingSegment("agency_company")}
                    >
                      <div className="mega-card-body">
                        <strong>Enterprise Team to Plus · $999 - $1,499/mo</strong>
                        <p>
                          3,450 to 5,300 cycles · 190.8k credits · 100 brands / 40 seats.
                        </p>
                      </div>
                    </a>
                  </div>
                </div>

                <div className="mega-menu-footer">
                  <div className="mega-footer-content" />
                  <a
                    href={`${prefix}#pricing`}
                    className="mega-footer-link"
                    onClick={() => {
                      setPricingOpen(false);
                      setMenu(false);
                    }}
                  >
                    Compare All Plans Table →
                  </a>
                </div>
              </div>
            )}
          </div>

          <Link href="/login" onClick={() => setMenu(false)}>
            Sign in
          </Link>
        </div>
        <div className="nav-controls">
          <Link
            href="/signup"
            className="button primary nav-cta"
            onClick={() => setMenu(false)}
          >
            Get started <span aria-hidden="true">↗</span>
          </Link>
          <button
            type="button"
            className="theme-button"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? "☀ Light" : "☾ Dark"}
          </button>
          <button
            type="button"
            className="menu-button"
            aria-expanded={menu}
            aria-controls="landing-links"
            onClick={() => setMenu(!menu)}
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </nav>
    </header>
  );
}

export function LandingFooter({ home = true }: { home?: boolean }) {
  const prefix = home ? "" : "/";

  return (
    <footer className="arch-footer">
      <div className="wrap footer-top">
        <div className="footer-brand">
          <Link href="/" className="logo">
            <LandingLogo />
          </Link>
          <p>Understand and improve how your brand appears in AI search.</p>
        </div>
        <span className="footer-copy">© {new Date().getFullYear()} Savoir</span>
      </div>
      <div className="wrap footer-grid">
        <div>
          <strong>Product</strong>
          <a href={`${prefix}#product`}>Product</a>
          <a href={`${prefix}#solutions`}>Solutions</a>
          <a href={`${prefix}#pricing`}>Pricing</a>
        </div>
        <div>
          <strong>Platform</strong>
          <a href={`${prefix}#how`}>How it works</a>
          <a href={`${prefix}#showcase`}>Walkthrough</a>
          <a href={`${prefix}#methodology`}>Methodology</a>
        </div>
        <div>
          <strong>Resources</strong>
          <a href={`${prefix}#faq`}>Resources</a>
          <Link href="/updates">Updates</Link>
          <a href="/help">Help</a>
        </div>
        <div>
          <strong>Models</strong>
          {engines.map((e) => (
            <span key={e.name} className="footer-model">
              <EngineLogo name={e.name} size={13} />
              <span>
                {e.name}
                {e.status === "Planned" ? " (Planned)" : ""}
              </span>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
