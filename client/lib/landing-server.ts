import { apiOrigin } from "./api-origin";

export type MeterPlan = {
  slug: string;
  segment: string;
  version: number;
  label: string;
  price: string;
  currency: string;
  cadence: "monthly" | "one_time" | "free_acquisition";
  cycles: number;
  credits: number;
  responses: number;
  pages: number;
  documents: number;
  scans: number;
  reviews: number;
  brands: number;
  seats: number;
  features: { key: string; access: string; readiness: string }[];
};

export type WebsiteUpdateItem = {
  id: string;
  platform: string;
  title: string;
  description: string;
  sourceUrl: string;
  imageUrl: string | null;
};

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(1200),
    });
    if (!response.ok) return null;
    const payload = (await response.json().catch(() => null)) as
      | { success?: boolean; data?: T }
      | null;
    if (!payload || payload.success !== true || !("data" in payload)) {
      return null;
    }
    return payload.data ?? null;
  } catch {
    return null;
  }
}

export async function fetchLandingRuntimeData(): Promise<{
  initialPlans: MeterPlan[] | null;
  initialUpdates: WebsiteUpdateItem[] | null;
}> {
  let origin: string;
  try {
    origin = apiOrigin(process.env.API_ORIGIN);
  } catch {
    return { initialPlans: null, initialUpdates: null };
  }

  const [initialPlans, initialUpdates] = await Promise.all([
    fetchJson<MeterPlan[]>(`${origin}/v1/billing/meter/catalog`),
    fetchJson<WebsiteUpdateItem[]>(`${origin}/v1/website-content`),
  ]);

  return { initialPlans, initialUpdates };
}
