import { WebsiteUpdates } from "../../components/website-updates";
import { LandingHeader, LandingFooter } from "../../components/landing-chrome";
import { fetchLandingRuntimeData } from "../../lib/landing-server";
import "../landing.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Updates | Savoir",
  description: "Product releases, engine updates, and announcements from Savoir.",
  alternates: { canonical: "/updates" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Updates | Savoir",
    description: "Product releases, engine updates, and announcements from Savoir.",
    url: "/updates",
    siteName: "Savoir",
    type: "website" as const,
  },
  twitter: {
    card: "summary" as const,
    title: "Updates | Savoir",
    description: "Product releases, engine updates, and announcements from Savoir.",
  },
};

export default async function UpdatesPage() {
  const { initialUpdates } = await fetchLandingRuntimeData();
  return (
    <div className="landing">
      <a className="skip" href="#updates">
        Skip to content
      </a>
      <LandingHeader home={false} />
      <main>
        <WebsiteUpdates full initialItems={initialUpdates} />
      </main>
      <LandingFooter home={false} />
    </div>
  );
}
