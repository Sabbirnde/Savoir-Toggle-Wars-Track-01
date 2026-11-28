import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Check Your Brand Visibility | Free AI Audit — Savoir",
  description:
    "Run a free AI visibility audit to see how ChatGPT, Gemini, and answer engines describe and cite your brand.",
  alternates: { canonical: "/grader" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Check Your Brand Visibility | Free AI Audit — Savoir",
    description:
      "Run a free AI visibility audit to see how ChatGPT, Gemini, and answer engines describe and cite your brand.",
    url: "/grader",
    siteName: "Savoir",
    type: "website",
    images: [{ url: "/savoir-logo.svg", alt: "Savoir Free AI Visibility Audit" }],
  },
  twitter: {
    card: "summary",
    title: "Check Your Brand Visibility | Free AI Audit — Savoir",
    description:
      "Run a free AI visibility audit to see how ChatGPT, Gemini, and answer engines describe and cite your brand.",
    images: ["/savoir-logo.svg"],
  },
};

export default function GraderLayout({ children }: { children: ReactNode }) {
  return children;
}
