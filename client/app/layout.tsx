import type { Metadata } from "next";
import localFont from "next/font/local";
import { WorkspaceRouter } from "../components/workspace-router";
import "./globals.css";

const inter = localFont({
  src: "./fonts/Inter-Variable.ttf",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});
const fraunces = localFont({
  src: "./fonts/Fraunces-Variable.ttf",
  variable: "--font-fraunces",
  display: "swap",
  weight: "100 900",
});

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  try {
    if (raw) return new URL(raw);
  } catch {}
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  applicationName: "Savoir",
  title: "Savoir — AI visibility",
  description: "Understand how your brand appears in AI answers.",
  robots: { index: false, follow: false },
  openGraph: {
    siteName: "Savoir",
    type: "website",
    locale: "en_US",
    title: "Savoir — AI visibility",
    description: "Understand how your brand appears in AI answers.",
    images: [{ url: "/savoir-logo.svg", alt: "Savoir — AI visibility platform" }],
  },
  twitter: {
    card: "summary",
    title: "Savoir — AI visibility",
    description: "Understand how your brand appears in AI answers.",
    images: ["/savoir-logo.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var theme=localStorage.getItem('savoir-theme');document.documentElement.classList.toggle('dark',theme==='dark'||(!theme&&matchMedia('(prefers-color-scheme: dark)').matches))}catch{}`,
          }}
        />
        <WorkspaceRouter>{children}</WorkspaceRouter>
      </body>
    </html>
  );
}
