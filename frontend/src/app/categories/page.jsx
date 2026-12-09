import Categories from "@/views/Categories";
import { INDUSTRIES } from "@/constants/siteContent";

export const metadata = {
  title: "Industry Expertise | Category-Specific Sourcing for Global Buyers | EEC",
  description:
    "EEC supports international buyers across food and ingredients, fresh and frozen produce, home textiles, apparel and textiles and other consumer products, combining local manufacturing knowledge with category-specific sourcing and supplier evaluation expertise.",
  alternates: { canonical: "https://eectrade.com/categories" },
  openGraph: {
    type: "website",
    siteName: "Elan Exports Consultancy",
    title: "Industry Expertise | Category-Specific Sourcing for Global Buyers | EEC",
    description:
      "Local manufacturing knowledge with category-specific sourcing and supplier evaluation expertise.",
    url: "https://eectrade.com/categories",
  },
};

export default function CategoriesPage() {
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
              { "@type": "ListItem", position: 2, name: "Industry Expertise", item: "https://eectrade.com/categories" },
            ],
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "EEC industry expertise",
            numberOfItems: INDUSTRIES.items.length,
            itemListElement: INDUSTRIES.items.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.name,
              description: c.body,
              url: `https://eectrade.com/categories/${c.slug}`,
            })),
          }),
        }}
      />
      <Categories />
    </>
  );
}
