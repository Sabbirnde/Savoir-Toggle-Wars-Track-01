import { Landing } from "../components/landing";
import { fetchLandingRuntimeData } from "../lib/landing-server";
import "./landing.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Savoir — Be the brand AI recommends",
  description: "Understand how your brand appears in AI answers, what gets cited, and what to improve next.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Savoir — Be the brand AI recommends",
    description: "Understand how your brand appears in AI answers, what gets cited, and what to improve next.",
    url: "/",
    siteName: "Savoir",
    type: "website" as const,
    images: [{ url: "/savoir-logo.svg", alt: "Savoir — AI visibility platform" }],
  },
  twitter: {
    card: "summary" as const,
    title: "Savoir — Be the brand AI recommends",
    description: "Understand how your brand appears in AI answers, what gets cited, and what to improve next.",
    images: ["/savoir-logo.svg"],
  },
};

export default async function Home() {
  const { initialPlans, initialUpdates } = await fetchLandingRuntimeData();
  return <Landing initialPlans={initialPlans} initialUpdates={initialUpdates} />;
}
