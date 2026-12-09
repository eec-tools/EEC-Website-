import ForBuyers from "@/views/ForBuyers";

export const metadata = {
  title: "For Buyers | Sourcing & Advisory Partner for Global Buyers | EEC",
  description:
    "EEC works alongside international retailers, importers, distributors and procurement teams to provide trusted trade intelligence, access to vetted suppliers and professional sourcing support.",
  alternates: { canonical: "https://eectrade.com/for-buyers" },
  openGraph: {
    type: "website",
    siteName: "Elan Exports Consultancy",
    title: "For Buyers | Sourcing & Advisory Partner for Global Buyers | EEC",
    description:
      "Trusted trade intelligence, access to vetted suppliers and professional sourcing support for international buyers.",
    url: "https://eectrade.com/for-buyers",
  },
};

export default function ForBuyersPage() {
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
              { "@type": "ListItem", position: 2, name: "For Buyers", item: "https://eectrade.com/for-buyers" },
            ],
          }),
        }}
      />
      <ForBuyers />
    </>
  );
}
