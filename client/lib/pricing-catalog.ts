import type { MeterPlan } from "./landing-server";

function buildFeatures(
  pages: number,
  documents: number,
  scans: number,
  reviews: number,
  brands: number,
) {
  return [
    { key: "monitoring", access: "included", readiness: "live" },
    { key: "crawl", access: pages > 0 ? "included" : "excluded", readiness: "live" },
    { key: "studio", access: documents > 0 ? "included" : "excluded", readiness: documents > 0 ? "live" : "gated" },
    { key: "grader", access: scans > 0 ? "included" : "excluded", readiness: "live" },
    { key: "reviews", access: reviews > 0 ? "included" : "excluded", readiness: "live" },
    { key: "multibrand", access: brands > 1 ? "included" : "single", readiness: "live" },
  ];
}

function makePlan(
  slug: string,
  segment: "individual_brand" | "agency_company",
  label: string,
  price: string,
  cadence: "monthly" | "one_time" | "free_acquisition",
  cycles: number,
  credits: number,
  pages: number,
  documents: number,
  scans: number,
  reviews: number,
  brands: number,
  seats: number,
): MeterPlan {
  return {
    slug,
    segment,
    version: 1,
    label,
    price,
    currency: "USD",
    cadence,
    cycles,
    credits,
    responses: cycles * 4,
    pages,
    documents,
    scans,
    reviews,
    brands,
    seats,
    features: buildFeatures(pages, documents, scans, reviews, brands),
  };
}

export const DEFAULT_METER_PLANS: MeterPlan[] = [
  // Individual Brand Plans
  makePlan("brand-free", "individual_brand", "Free · Preview", "0", "free_acquisition", 2, 72, 10, 0, 0, 0, 1, 1),
  makePlan("brand-entry-pass", "individual_brand", "Entry Pass", "5", "one_time", 8, 288, 10, 0, 0, 0, 1, 1),
  makePlan("brand-micro", "individual_brand", "Micro · Weekly monitoring", "9", "monthly", 26, 936, 25, 0, 0, 0, 1, 1),
  makePlan("brand-launch", "individual_brand", "Launch · Weekly-to-twice-weekly", "19", "monthly", 72, 2592, 60, 1, 0, 0, 1, 1),
  makePlan("brand-essential", "individual_brand", "Essential · Lightweight daily", "29", "monthly", 125, 4500, 100, 2, 0, 1, 1, 1),
  makePlan("brand-plus", "individual_brand", "Plus · Daily & coverage insights", "39", "monthly", 175, 6300, 200, 3, 0, 2, 1, 1),
  makePlan("brand-starter", "individual_brand", "Starter · Action recommendations", "49", "monthly", 195, 7020, 300, 5, 1, 3, 1, 1),
  makePlan("brand-growth", "individual_brand", "Growth · Scheduled recommendations", "69", "monthly", 290, 10440, 500, 7, 1, 5, 1, 2),
  makePlan("brand-pro", "individual_brand", "Pro · Collaborative reporting", "99", "monthly", 435, 15660, 800, 10, 2, 8, 2, 3),
  makePlan("brand-business", "individual_brand", "Business · Multibrand analytics", "149", "monthly", 655, 23580, 1300, 18, 3, 12, 3, 4),
  makePlan("brand-advanced", "individual_brand", "Advanced · Integrations", "199", "monthly", 840, 30240, 2000, 27, 4, 18, 4, 5),
  makePlan("brand-premium", "individual_brand", "Premium · Advanced workflows", "249", "monthly", 1000, 36000, 3000, 40, 6, 25, 5, 6),
  makePlan("brand-scale", "individual_brand", "Scale · Negotiated sales support", "349", "monthly", 1380, 49680, 4500, 65, 8, 40, 6, 8),

  // Agencies & Companies Plans
  makePlan("agency-prospecting", "agency_company", "Prospecting · No recurring-client SLA", "49", "monthly", 150, 5400, 100, 1, 2, 0, 2, 2),
  makePlan("agency-lite", "agency_company", "Agency Lite · Initial clients", "99", "monthly", 300, 10800, 300, 3, 3, 2, 3, 3),
  makePlan("agency-studio", "agency_company", "Agency Studio · Collaborative pitch", "149", "monthly", 530, 19080, 500, 6, 4, 4, 5, 4),
  makePlan("agency-team", "agency_company", "Agency Team · Multi-client reporting", "199", "monthly", 740, 26640, 750, 9, 6, 6, 7, 5),
  makePlan("agency-growth", "agency_company", "Agency Growth · Pooled monitoring", "299", "monthly", 1140, 41040, 1200, 15, 8, 10, 10, 7),
  makePlan("agency-business", "agency_company", "Agency Business · More seats", "399", "monthly", 1500, 54000, 1800, 22, 12, 15, 15, 8),
  makePlan("agency-pro", "agency_company", "Agency Pro · Advanced workflows", "499", "monthly", 1850, 66600, 2500, 30, 16, 22, 20, 10),
  makePlan("agency-scale", "agency_company", "Agency Scale · Partner reporting", "599", "monthly", 2190, 78840, 3300, 40, 20, 30, 25, 12),
  makePlan("agency-partner", "agency_company", "Agency Partner · Capacity-heavy", "799", "monthly", 2860, 102960, 5000, 60, 30, 45, 40, 20),
  makePlan("agency-enterprise-team", "agency_company", "Company Enterprise Team", "999", "monthly", 3450, 124200, 7000, 85, 40, 60, 60, 25),
  makePlan("agency-enterprise-plus", "agency_company", "Company Enterprise Plus", "1499", "monthly", 5300, 190800, 10000, 125, 60, 90, 100, 40),
];
