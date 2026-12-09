import React from "react";
import HeroBanner from "@/components/landing/HeroBanner";
import SourcingJourney, { JourneyClosing } from "@/components/SourcingJourney";
import EngagementModels from "@/components/EngagementModels";
import {
  HomeServiceCards,
  WhyBuyersTrust,
  HomeIndustries,
  HomeInsights,
  HomeFaq,
  HomeContact,
} from "@/components/landing/HomeSections";
import { HOME_FAQ } from "@/constants/siteContent";

export const metadata = {
  title: "Elan Exports Consultancy | Sourcing & Advisory Services for Global Buyers",
  description:
    "A boutique, fee-based sourcing and advisory partner providing trusted trade intelligence and access to vetted suppliers for global buyers. Singapore headquartered.",
  alternates: { canonical: "https://eectrade.com/" },
  openGraph: {
    type: "website",
    siteName: "Elan Exports Consultancy",
    title: "Elan Exports Consultancy | Sourcing & Advisory Services for Global Buyers",
    description:
      "Trusted trade intelligence and access to vetted suppliers for global buyers. Experience. Confidentiality. Integrity.",
    url: "https://eectrade.com/",
  },
};

// Homepage order (brief): 1 opening banner, 2 sourcing journey, 3 services, 4 engagement models,
// 5 why buyers trust EEC + industry expertise + insights, 6 FAQs, 7 contact.
export default function Home() {
  return (
    <div data-testid="home-page">
      {/* FAQPage structured data: kept in step with the FAQ on the page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: HOME_FAQ.map(({ q, a }) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a.join(" ") },
            })),
          }),
        }}
      />
      <HeroBanner />
      <SourcingJourney>
        <JourneyClosing />
      </SourcingJourney>
      <HomeServiceCards />
      <EngagementModels />
      <WhyBuyersTrust />
      <HomeIndustries />
      <HomeInsights />
      <HomeFaq items={HOME_FAQ} />
      <HomeContact />
    </div>
  );
}
