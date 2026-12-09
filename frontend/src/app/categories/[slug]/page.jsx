import React from "react";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { INDUSTRIES, contactHref } from "@/constants/siteContent";
import { CheckList } from "@/components/PageHero";

// One page per industry, reached from Industry Expertise. Copy describes what EEC does for the buyer
// (sourcing, evaluation and support), not products for sale. The earlier supplier-vetting and
// certification-screening sections were removed pending a management accuracy review of those claims.

const SUPPORT = (name) => [
  `Trade intelligence on ${name.toLowerCase()}: market capabilities, key manufacturing regions, indicative pricing and sourcing feasibility.`,
  "Supplier search and shortlisting against your product, quality and commercial requirements.",
  "Supplier evaluation: business credentials, manufacturing capabilities, relevant certifications and export experience, separating verified information from supplier declarations.",
  "Commercial and order support: quotation comparison, samples, supplier communication and order follow-up within the agreed scope.",
];

export async function generateStaticParams() {
  return INDUSTRIES.items.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props) {
  const { slug } = await props.params;
  const category = INDUSTRIES.items.find((c) => c.slug === slug);
  if (!category) return {};
  const title = `${category.name} Sourcing Expertise | EEC`;
  const description = `${category.body} EEC combines local manufacturing knowledge with category-specific sourcing and supplier evaluation expertise for global buyers.`;
  return {
    title,
    description,
    alternates: { canonical: `https://eectrade.com/categories/${slug}` },
    openGraph: { type: "website", siteName: "Elan Exports Consultancy", title, description, url: `https://eectrade.com/categories/${slug}` },
  };
}

export default async function CategoryPage(props) {
  const { slug } = await props.params;
  const category = INDUSTRIES.items.find((c) => c.slug === slug);
  if (!category) redirect("/categories");

  const related = INDUSTRIES.items.filter((c) => c.slug !== slug).slice(0, 3);
  const canonical = `https://eectrade.com/categories/${slug}`;

  return (
    <div data-testid="category-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://eectrade.com" },
              { "@type": "ListItem", position: 2, name: "Industry Expertise", item: "https://eectrade.com/categories" },
              { "@type": "ListItem", position: 3, name: category.name, item: canonical },
            ],
          }),
        }}
      />

      <nav aria-label="Breadcrumb" className="border-b hairline bg-white">
        <ol className="mx-auto flex max-w-7xl items-center gap-2 px-6 py-4 text-sm text-[#5A6B68] lg:px-10">
          <li><Link href="/" className="hover:text-[#102C2B]">Home</Link></li>
          <ChevronRight size={14} aria-hidden="true" />
          <li><Link href="/categories" className="hover:text-[#102C2B]">Industry Expertise</Link></li>
          <ChevronRight size={14} aria-hidden="true" />
          <li aria-current="page" className="font-medium text-[#102C2B]">{category.name}</li>
        </ol>
      </nav>

      <section className="border-b hairline bg-[#F3F5EF]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="lg:col-span-7">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#087F68]">Industry expertise</p>
            <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-[#102C2B] sm:text-5xl">{category.name}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#3D524F]">{category.body}</p>
            <p className="mt-4 max-w-2xl leading-relaxed text-[#3D524F]">
              EEC combines local manufacturing knowledge with category-specific sourcing and supplier evaluation expertise.
            </p>
            <Link href={contactHref({ industry: category.industry })} className="eec-btn-primary mt-8" data-testid="category-cta-intake">
              Share your product requirements <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden bg-white">
              <Image src={category.image} alt={category.alt} fill priority sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20" aria-labelledby="support-heading">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:px-10">
          <h2 id="support-heading" className="font-display text-3xl tracking-tight text-[#102C2B] lg:col-span-4 lg:text-4xl">
            How EEC supports buyers in {category.name.toLowerCase()}
          </h2>
          <div className="lg:col-span-8">
            <CheckList items={SUPPORT(category.name)} />
            <p className="mt-8 leading-relaxed text-[#3D524F]">
              Services are agreed with you in advance, including scope, deliverables and professional fees.{" "}
              <Link href="/services" className="font-medium text-[#087F68] underline underline-offset-4">See all services</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#F3F5EF] py-16 lg:py-20" aria-labelledby="related-heading">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <h2 id="related-heading" className="font-display text-3xl tracking-tight text-[#102C2B] lg:text-4xl">Other industries we support</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {related.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="block h-full border border-[#DFE5DA] bg-white p-6 transition-colors hover:border-[#087F68]" data-testid={`related-category-${c.slug}`}>
                  <span className="font-display text-xl text-[#102C2B]">{c.name}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-[#3D524F]">{c.body}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 max-w-3xl leading-relaxed text-[#3D524F]">{INDUSTRIES.note}</p>
        </div>
      </section>
    </div>
  );
}
