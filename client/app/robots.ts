import type { MetadataRoute } from "next";

function siteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  try {
    if (raw) return new URL(raw).origin;
  } catch {}
  return "http://localhost:3000";
}

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/grader", "/updates", "/help"],
        disallow: [
          "/account",
          "/actions",
          "/answers",
          "/auth/",
          "/axo",
          "/billing",
          "/citations",
          "/competitors",
          "/connections",
          "/content",
          "/dashboard",
          "/forgot-password",
          "/grader/",
          "/login",
          "/monitoring",
          "/onboarding",
          "/operator",
          "/projects",
          "/prompts",
          "/reporting",
          "/reset-password",
          "/signup",
          "/technical",
          "/traffic",
          "/verify-email",
          "/visibility",
          "/v1/",
        ],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
