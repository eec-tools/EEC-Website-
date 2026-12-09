import Services from "@/views/Services";

export const metadata = {
  title: "Sourcing & Advisory Services for Global Buyers | EEC",
  description:
    "Trade intelligence and advisory, supplier search and evaluation, commercial and order support, and ongoing local sourcing support in India. Flexible engagement models for global buyers.",
  alternates: { canonical: "https://eectrade.com/services" },
  openGraph: {
    type: "website",
    siteName: "Elan Exports Consultancy",
    title: "Sourcing & Advisory Services for Global Buyers | EEC",
    description:
      "Professional sourcing and advisory services across six stages: Discover, Explore, Evaluate, Engage, Execute and Grow.",
    url: "https://eectrade.com/services",
  },
};

const SERVICES = [
  ["Initial sourcing discussion", "Understand your sourcing requirements, identify your procurement challenges and determine the appropriate next steps. A complimentary initial discussion."],
  ["Trade Intelligence & Advisory", "Market and industry research, product availability, manufacturing regions, indicative pricing, sourcing feasibility and relevant commercial and compliance considerations."],
  ["Supplier Search", "Identification of relevant manufacturers, screening against buyer requirements and supplier shortlisting."],
  ["Supplier Evaluation", "Legal identity and registration checks, documentation and certification verification, manufacturing capability assessment and risk identification."],
  ["Commercial Support", "Requests for quotations, quotation comparison, sample coordination, commercial discussions and support with supplier selection."],
  ["Order Support", "Supplier communication, production and order follow-ups, coordination of inspections and order progress reporting."],
  ["Ongoing Sourcing Support", "Dedicated local sourcing support, supplier development, category exploration, RFQ management and regular reporting to procurement teams."],
];

export default function ServicesPage() {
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
              { "@type": "ListItem", position: 2, name: "Services", item: "https://eectrade.com/services" },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            serviceType: "Sourcing and Advisory Services",
            provider: { "@type": "Organization", name: "Elan Exports Consultancy Pte. Ltd.", url: "https://eectrade.com" },
            audience: { "@type": "BusinessAudience", name: "International buyers, importers, retailers and procurement teams" },
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "EEC Sourcing & Advisory Services",
              itemListElement: SERVICES.map(([name, description]) => ({
                "@type": "Offer",
                itemOffered: { "@type": "Service", name, description },
              })),
            },
          }),
        }}
      />
      <Services />
    </>
  );
}
