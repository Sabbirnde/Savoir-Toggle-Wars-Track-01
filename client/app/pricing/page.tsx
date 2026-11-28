import { Landing } from "../../components/landing";
import { fetchLandingRuntimeData } from "../../lib/landing-server";
import "../landing.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Plans & Pricing | Savoir",
  description:
    "Transparent AEO and GEO pricing for individual brands, agencies, and enterprise teams. Compare monitoring cycles, audits, and credits.",
  alternates: { canonical: "/pricing" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Plans & Pricing | Savoir",
    description:
      "Compare monitoring cycles, website audits, and content tools across Savoir plans for brands and agencies.",
    url: "/pricing",
    siteName: "Savoir",
    type: "website" as const,
    images: [{ url: "/savoir-logo.svg", alt: "Savoir Plans & Pricing" }],
  },
  twitter: {
    card: "summary" as const,
    title: "Plans & Pricing | Savoir",
    description:
      "Compare monitoring cycles, website audits, and content tools across Savoir plans for brands and agencies.",
    images: ["/savoir-logo.svg"],
  },
};

export default async function Pricing() {
  const { initialPlans, initialUpdates } = await fetchLandingRuntimeData();
  return (
    <Landing
      focusPricing
      initialPlans={initialPlans}
      initialUpdates={initialUpdates}
    />
  );
}
