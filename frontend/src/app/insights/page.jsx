import Insights from "@/views/Insights";
import { INSIGHTS } from "@/constants/siteContent";

export const metadata = {
  title: "Insights | Trusted Trade Intelligence for Global Buyers | EEC",
  description: INSIGHTS.pageIntro,
  alternates: { canonical: "https://eectrade.com/insights" },
  openGraph: {
    type: "website",
    siteName: "Elan Exports Consultancy",
    title: "Insights | Trusted Trade Intelligence for Global Buyers | EEC",
    description: INSIGHTS.pageIntro,
    url: "https://eectrade.com/insights",
  },
};

export default function InsightsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://eectrade.com" },
              { "@type": "ListItem", position: 2, name: "Insights", item: "https://eectrade.com/insights" },
            ],
          }),
        }}
      />
      <Insights />
    </>
  );
}
