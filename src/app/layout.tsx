import "./globals.css";
import type { ReactNode } from "react";
import type { Metadata } from "next";

const SITE_URL = "https://www.contractpros.co.uk";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ContractPros UK – Contract & Interim Recruitment Made Easy",
    template: "%s | ContractPros UK",
  },
  description:
    "ContractPros connects companies, agencies and contract professionals. Create a profile, explore opportunities and arrange engagements.",
  applicationName: "ContractPros",


  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ContractPros",
    title: "ContractPros UK – Contract & Interim Recruitment Made Easy",
    description:
      "Connect with contract and interim professionals. Explore opportunities and arrange engagements.",
    images: [
      {
        url: "/company-logo-new.png",
        width: 1200,
        height: 630,
        alt: "ContractPros",
      },
    ],
    locale: "en_GB",
  },

  twitter: {
    card: "summary_large_image",
    title: "ContractPros UK",
    description:
      "Connect with contract and interim professionals. Explore opportunities and arrange engagements.",
    images: ["/company-logo-new.png"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Global gradient glow */}
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(168,85,247,0.18),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(59,130,246,0.12),_transparent_55%)]" />

        <div className="min-h-screen">{children}</div>
      <script defer src="/mia-tracker.js?v=20261126privacy" data-site="contract-pros" />
      <script defer src="/mia-campaign.js?v=20261201" /></body>
    </html>
  );
}
