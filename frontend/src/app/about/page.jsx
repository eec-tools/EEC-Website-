import About from "@/views/About";

export const metadata = {
  title: "About Elan Exports Consultancy | Boutique Sourcing & Advisory Partner",
  description: "EEC is a boutique, fee-based sourcing and advisory partner providing trusted trade intelligence and access to vetted suppliers for global buyers, with the highest standards of confidentiality and integrity. Headquartered in Singapore.",
  alternates: {
    canonical: "https://eectrade.com/about",
  },
  openGraph: {
    type: "website",
    siteName: "Elan Exports Consultancy",
    title: "About EEC | Boutique Sourcing & Advisory Partner | Elan Exports Consultancy",
    description: "A boutique, fee-based sourcing and advisory partner for global buyers. Confidentiality, integrity and commercial transparency.",
    url: "https://eectrade.com/about",
  },
};

export default function AboutPage() {
  return (
    <>
      {/* BreadcrumbList Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://eectrade.com" },
              { "@type": "ListItem", position: 2, name: "About Us", item: "https://eectrade.com/about" }
            ]
          })
        }}
      />
      <About />
    </>
  );
}
