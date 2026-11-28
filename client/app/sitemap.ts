import type { MetadataRoute } from "next";

function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  try {
    if (raw) return new URL(raw).origin;
  } catch {}
  return "http://localhost:3000";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  const now = new Date();
  return [
    { url: `${origin}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/grader`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/updates`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${origin}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
}
