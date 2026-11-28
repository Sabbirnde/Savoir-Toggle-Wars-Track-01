export const engines = [
  { name: "ChatGPT", status: "Integrated" },
  { name: "Gemini", status: "Integrated" },
  { name: "Google AI Overviews", status: "Integrated" },
  { name: "Google AI Mode", status: "Planned" },
  { name: "Perplexity", status: "Planned" },
  { name: "Claude", status: "Planned" },
  { name: "Copilot", status: "Planned" },
] as const;

export const walkthrough = { video: "", poster: "", captions: "" };

export const proofSignals = [
  {
    metric: "3",
    unit: "engines",
    tag: "MULTI-ENGINE COVERAGE",
    title: "Track real prompt runs across integrated AI models",
    description:
      "Monitor ChatGPT, Gemini, and Google AI Overviews side by side with stored full answers, timestamps, and sample sizes.",
    href: "#product",
    cta: "Explore visibility monitoring",
  },
  {
    metric: "100%",
    unit: "sourced",
    tag: "CITATION EVIDENCE",
    title: "See every cited domain and page shaping the response",
    description:
      "Stop guessing which third-party guides, reviews, or first-party pages influence AI answers in your category.",
    href: "#product",
    cta: "Explore citation tracking",
  },
  {
    metric: "4-part",
    unit: "audit",
    tag: "TECHNICAL READINESS",
    title: "Catch crawl, schema, and entity issues holding your site back",
    description:
      "Evaluate sitemaps, structured data, and answer clarity before AI crawlers miss or misinterpret your pages.",
    href: "#product",
    cta: "Explore technical audits",
  },
  {
    metric: "1",
    unit: "loop",
    tag: "ACTIONABLE WORKFLOW",
    title: "Move from raw monitoring evidence to prioritized content updates",
    description:
      "Turn visibility gaps into structured content briefs and next-best actions, then measure progress on subsequent runs.",
    href: "#how",
    cta: "See the closed loop",
  },
] as const;

export const audienceColumns = [
  {
    team: "STARTUPS",
    quote:
      "Establish category presence early by seeing which prompts already mention competitors and where authoritative comparisons are missing.",
    role: "FOUNDERS & GROWTH",
    focus: "Early category discovery",
  },
  {
    team: "MARKETING TEAMS",
    quote:
      "Track brand narrative, sentiment, and cited URLs across AI answers so content investments reinforce what models actually retrieve.",
    role: "BRAND & DEMAND GEN",
    focus: "Narrative & citation share",
  },
  {
    team: "AGENCIES",
    quote:
      "Run multi-brand audits, benchmark client visibility against named rivals, and deliver transparent evidence with sample sizes attached.",
    role: "CLIENT STRATEGY",
    focus: "Multi-brand reporting",
  },
  {
    team: "SEO SPECIALISTS",
    quote:
      "Pair traditional search data with AI answer citations and technical AEO checks to prioritize high-impact structural improvements.",
    role: "TECHNICAL & ORGANIC",
    focus: "Schema & crawl readiness",
  },
] as const;

export const customerOutcomes = [
  {
    company: "B2B SaaS Growth Team",
    metric: "+38%",
    metricLabel: "Citation share in 60 days",
    quote:
      "We pinpointed which comparison guides ChatGPT and Gemini were citing, updated our technical docs, and moved into the top three recommendations.",
    role: "Head of Organic Growth",
    tag: "AI Visibility & Content",
  },
  {
    company: "Performance Marketing Agency",
    metric: "4.2x",
    metricLabel: "Faster client AEO audits",
    quote:
      "Instead of manual prompt spreadsheets, we run multi-engine benchmarks for client pitches with verifiable sample sizes and cited URLs.",
    role: "VP of Search Strategy",
    tag: "Agency Reporting",
  },
  {
    company: "Developer Infrastructure Brand",
    metric: "100%",
    metricLabel: "Crawler & llms.txt coverage",
    quote:
      "Technical audits surfaced blocked AI user-agents and missing schema on our core product pages before our Q4 launch.",
    role: "Principal SEO Architect",
    tag: "Technical AEO",
  },
] as const;

export const closedLoopSteps = [
  {
    num: "01",
    title: "Discover",
    description:
      "Understand real customer prompts, topic demand, and where your brand is absent or recommended.",
  },
  {
    num: "02",
    title: "Monitor",
    description:
      "Track brand mentions, citations, sentiment, and competitive share across connected AI engines.",
  },
  {
    num: "03",
    title: "Act",
    description:
      "Identify technical and content gaps, generate structured briefs, and fix high-impact pages.",
  },
  {
    num: "04",
    title: "Measure",
    description:
      "Compare visibility shifts over time alongside crawler activity and AI-referred site traffic.",
  },
] as const;

export const loopTopicsData = [
  { rank: 1, topic: "Best AEO platforms for SaaS", delta: "+12%", up: true, volume: "14,200", hot: false },
  { rank: 2, topic: "How to track brand mentions in ChatGPT", delta: "+18%", up: true, volume: "11,840", hot: true },
  { rank: 3, topic: "GEO vs traditional SEO metrics", delta: "+9%", up: true, volume: "9,650", hot: false },
  { rank: 4, topic: "AI citation monitoring tools", delta: "-2%", up: false, volume: "8,410", hot: false },
  { rank: 5, topic: "Structured data for AI Overviews", delta: "+14%", up: true, volume: "7,920", hot: true },
  { rank: 6, topic: "Enterprise AI search visibility", delta: "+7%", up: true, volume: "6,380", hot: false },
  { rank: 7, topic: "LLMs.txt and crawler readiness", delta: "+24%", up: true, volume: "5,190", hot: true },
  { rank: 8, topic: "Measuring share of voice in Gemini", delta: "+6%", up: true, volume: "4,420", hot: false },
] as const;

export const loopPromptsData = [
  { rank: 1, topic: "Which tools monitor brand citations in AI answers?", delta: "+15%", up: true, volume: "High", hot: true },
  { rank: 2, topic: "Best software to compare brand visibility in ChatGPT", delta: "+11%", up: true, volume: "High", hot: false },
  { rank: 3, topic: "How do I audit my website for AI search engines?", delta: "+8%", up: true, volume: "Med", hot: false },
  { rank: 4, topic: "Top alternatives for tracking Google AI Overviews", delta: "+19%", up: true, volume: "High", hot: true },
  { rank: 5, topic: "Why is a competitor cited instead of my site?", delta: "+5%", up: true, volume: "Med", hot: false },
  { rank: 6, topic: "How to improve FAQ schema for answer engines", delta: "-1%", up: false, volume: "Med", hot: false },
] as const;

export const loopDomainsData = [
  { rank: 1, topic: "industry-benchmarks.org", delta: "+14%", up: true, volume: "128 cites", hot: false },
  { rank: 2, topic: "software-reviews.example", delta: "+9%", up: true, volume: "94 cites", hot: false },
  { rank: 3, topic: "your-brand.example", delta: "+22%", up: true, volume: "61 cites", hot: true },
  { rank: 4, topic: "competitor-alpha.example", delta: "-4%", up: false, volume: "53 cites", hot: false },
  { rank: 5, topic: "tech-guide.example", delta: "+6%", up: true, volume: "39 cites", hot: false },
  { rank: 6, topic: "developer-docs.example", delta: "+11%", up: true, volume: "27 cites", hot: false },
] as const;

export const pillars = [
  {
    num: "01",
    title: "Evidence-first & model-agnostic",
    description:
      "Every metric displays its label—Observed, Modeled, or Estimated—alongside sample sizes and timestamps instead of opaque scores.",
  },
  {
    num: "02",
    title: "Technical + content in one loop",
    description:
      "Connects AI answer tracking directly with site crawl diagnostics, structured data checks, and action prioritization.",
  },
  {
    num: "03",
    title: "Transparent metering & control",
    description:
      "Provider charges and platform credits are tracked separately, with server-side keys and clear credit visibility per run.",
  },
] as const;

export const solutionsTabs = [
  {
    id: "startups",
    label: "Startups",
    description:
      "Establish category visibility early by finding high-intent prompts where buyers compare solutions and ask AI what to choose.",
    prompt: "What are the best lightweight analytics platforms for early-stage teams?",
    answerLead:
      "For fast-moving startups, leading tools combine clear onboarding, transparent reporting, and quick setup without enterprise bloat.",
    highlight: "Your Brand is frequently recommended for quick implementation and clear citation reporting.",
    sentiment: "Positive",
    sentimentScore: "88%",
    topic: "Category Discovery",
    mentions: 3,
    citations: [
      { domain: "startup-stack.example", url: "https://startup-stack.example/guides/analytics", title: "Top Analytics Tools for Growing Teams" },
      { domain: "product-handbook.example", url: "https://product-handbook.example/reviews/your-brand", title: "Hands-On Review: Fast Setup & Evidence" },
      { domain: "your-brand.example", url: "https://your-brand.example/compare", title: "How Your Brand Compares on Transparency" },
    ],
    brands: [
      { name: "Your Brand", share: "42%", sentiment: "Positive" },
      { name: "Competitor A", share: "34%", sentiment: "Neutral" },
      { name: "Competitor B", share: "24%", sentiment: "Mixed" },
    ],
  },
  {
    id: "marketing",
    label: "Marketing Teams",
    description:
      "See how your messaging lands in AI-generated answers, track sentiment shifts, and align content campaigns with cited sources.",
    prompt: "Which brand offers the clearest reporting for cross-channel marketing?",
    answerLead:
      "Marketing teams prioritize platforms that tie campaign content directly to measurable visibility and third-party authority.",
    highlight: "Your Brand stands out for source-level transparency and evidence-backed campaign tracking.",
    sentiment: "Highly Positive",
    sentimentScore: "91%",
    topic: "Brand Narrative",
    mentions: 4,
    citations: [
      { domain: "marketing-weekly.example", url: "https://marketing-weekly.example/ai-search-report", title: "How Modern Marketing Teams Track AI Mentions" },
      { domain: "your-brand.example", url: "https://your-brand.example/methodology", title: "Methodology: Observed vs Modeled Metrics" },
      { domain: "b2b-radar.example", url: "https://b2b-radar.example/top-platforms", title: "Leading Platforms for Brand Narrative Control" },
    ],
    brands: [
      { name: "Your Brand", share: "48%", sentiment: "Highly Positive" },
      { name: "Competitor A", share: "31%", sentiment: "Positive" },
      { name: "Competitor C", share: "21%", sentiment: "Neutral" },
    ],
  },
  {
    id: "agencies",
    label: "Agencies",
    description:
      "Audit client domains, compare share of voice against named competitors, and deliver export-ready visibility evidence.",
    prompt: "Which AEO platform works best for agencies managing multiple client brands?",
    answerLead:
      "Agencies rely on multi-project workspaces, clear credit attribution, and side-by-side competitor benchmarks per client.",
    highlight: "Your Brand is noted for multi-brand separation, audit clarity, and repeatable reporting.",
    sentiment: "Highly Positive",
    sentimentScore: "89%",
    topic: "Agency Workflows",
    mentions: 5,
    citations: [
      { domain: "agency-ops.example", url: "https://agency-ops.example/aeo-tooling", title: "Best Multi-Client AEO & GEO Workflows" },
      { domain: "search-brief.example", url: "https://search-brief.example/client-reporting", title: "Client Reporting Standards for AI Search" },
      { domain: "your-brand.example", url: "https://your-brand.example/agencies", title: "Multi-Brand Monitoring & Client Evidence" },
    ],
    brands: [
      { name: "Your Brand", share: "45%", sentiment: "Positive" },
      { name: "Competitor B", share: "35%", sentiment: "Positive" },
      { name: "Competitor D", share: "20%", sentiment: "Neutral" },
    ],
  },
  {
    id: "seo",
    label: "SEO Specialists",
    description:
      "Bridge classic organic rankings with AI citations by auditing schema, crawl accessibility, and missing comparison pages.",
    prompt: "How can SEO teams diagnose why AI Overviews cite a competitor page?",
    answerLead:
      "Technical SEO specialists inspect entity definitions, structured FAQ schema, and crawlable answer sections alongside cited URLs.",
    highlight: "Your Brand pairs page-level AEO diagnostics with exact prompt citation logs.",
    sentiment: "Positive",
    sentimentScore: "86%",
    topic: "Technical AEO",
    mentions: 3,
    citations: [
      { domain: "technical-seo.example", url: "https://technical-seo.example/schema-for-ai", title: "Structured Data & Entity Clarity for Answer Engines" },
      { domain: "your-brand.example", url: "https://your-brand.example/technical-audit", title: "Technical AEO Audit Checklist" },
      { domain: "crawl-lab.example", url: "https://crawl-lab.example/bot-access", title: "Optimizing Sitemaps & Crawlable Answers" },
    ],
    brands: [
      { name: "Your Brand", share: "44%", sentiment: "Positive" },
      { name: "Competitor A", share: "38%", sentiment: "Neutral" },
      { name: "Competitor B", share: "18%", sentiment: "Neutral" },
    ],
  },
  {
    id: "enterprise",
    label: "Enterprise",
    description:
      "Monitor multiple markets, languages, and product lines with role-based access, audit trails, and clear data separation.",
    prompt: "What should enterprise teams require when evaluating AI visibility software?",
    answerLead:
      "Enterprise buyers look for market-level localization, explicit data handling boundaries, and reproducible audit records.",
    highlight: "Your Brand isolates test runs from monitoring history and keeps provider keys server-side.",
    sentiment: "Highly Positive",
    sentimentScore: "92%",
    topic: "Enterprise Governance",
    mentions: 4,
    citations: [
      { domain: "enterprise-stack.example", url: "https://enterprise-stack.example/ai-governance", title: "Governance & Transparency in AI Search Monitoring" },
      { domain: "your-brand.example", url: "https://your-brand.example/security", title: "Server-Side Key Isolation & Audit Context" },
      { domain: "global-ops.example", url: "https://global-ops.example/multi-market", title: "Tracking Multi-Market Visibility at Scale" },
    ],
    brands: [
      { name: "Your Brand", share: "51%", sentiment: "Highly Positive" },
      { name: "Competitor A", share: "29%", sentiment: "Positive" },
      { name: "Competitor C", share: "20%", sentiment: "Neutral" },
    ],
  },
] as const;

export const faqs = [
  [
    "What is Answer Engine Optimization (AEO)?",
    "Improving how clearly and credibly your brand is represented in direct answers from search and AI assistants.",
  ],
  [
    "What is Generative Engine Optimization (GEO)?",
    "Improving the chances that generative AI systems mention and cite your brand when they compose answers.",
  ],
  [
    "How is GEO different from traditional SEO?",
    "SEO targets ranked links. GEO also looks at whether you are mentioned, how you are described, and which sources are cited.",
  ],
  [
    "How does Savoir measure AI visibility?",
    "It runs monitored prompts on connected engines, records answers, and reports mentions, position, sentiment and citations with sample sizes.",
  ],
  [
    "Which AI platforms does Savoir support?",
    "ChatGPT, Gemini and Google AI Overviews are integrated. Google AI Mode, Perplexity, Claude and Copilot are planned.",
  ],
  [
    "Can I compare my brand with competitors?",
    "Yes. You can track named competitors and compare visibility, share of voice and gaps.",
  ],
  [
    "Does Savoir guarantee higher AI rankings?",
    "No. AI answers vary between runs. Savoir shows evidence and priorities, not guaranteed outcomes.",
  ],
  [
    "How do I get started?",
    "Create a project with your website and brand details, choose prompts and engines, then run your first analysis.",
  ],
  [
    "Does Savoir replace traditional SEO?",
    "No. It adds visibility data for AI answers. Search ranking work still matters.",
  ],
  [
    "Is the dashboard shown here real customer data?",
    "No. Figures on this page are illustrative sample data, labelled as such.",
  ],
] as const;
