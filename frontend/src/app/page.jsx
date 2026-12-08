import React from "react";
import Link from "next/link";
import { COMPANY } from "@/constants/company";
import FaqAccordion from "@/components/FaqAccordion";
import ServicesIntro from "@/components/ServicesIntro";
import {
  LandingHero,
  LandingStages,
  LandingWhy,
  LandingCategories,
  LandingInsights,
  LandingProcess,
} from "@/components/landing/LandingSections";
import LandingConnect from "@/components/landing/LandingConnect";

const FAQ = [
  { q: "What is Elan Exports Consultancy?", a: `Elan Exports Consultancy (EEC) is a Singapore-headquartered global sourcing consultancy connecting buyers with verified manufacturers worldwide, with deep specialisation across India and Southeast Asia. Built on 20 years of founder experience in international trade, EEC operates on a transparent commercial model with predictable shipments, functioning as an embedded sourcing arm for buyers rather than a transactional marketplace.` },
  { q: "What countries does EEC source from?", a: "EEC sources from India, Asia and select global markets. India remains the primary sourcing market across food commodities, textiles, fresh produce, processed foods, hospital textiles and eco-friendly products. EEC also works with verified manufacturers in Vietnam, Bangladesh, Indonesia, Thailand and other countries based on category requirements. Every supplier in the network is verified before any RFQ is deployed to a buyer." },
  { q: "How is EEC different from a sourcing marketplace?", a: "Unlike traditional sourcing marketplaces, EEC provides personalised sourcing and procurement consultancy. Suppliers are recommended based on their capabilities, quality and suitability for buyer requirements, not commercial incentives." },
  { q: "What is landed cost, and how does EEC model it?", a: "Landed cost is the total cost of a product at the destination warehouse, including factory price (FOB), freight, insurance, import duties, customs clearance and last-mile delivery. EEC provides transparent landed cost comparisons for sourcing projects before the buyer commits to a supplier. This gives procurement teams an accurate, comparable basis for supplier decisions across categories and geographies." },
  { q: "How does EEC price its services?", a: "EEC offers flexible pricing based on the nature of each engagement, including buyer consultancy fees, transaction-based arrangements and specialised export advisory services." },
];

export default function Home() {
  return (
    <div data-testid="home-page">
      {/* FAQPage Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": FAQ.map(({ q, a }) => ({
              "@type": "Question",
              "name": q,
              "acceptedAnswer": { "@type": "Answer", "text": a },
            })),
          }),
        }}
      />
      <ServicesIntro />
      <LandingHero />
      <LandingStages />
      <LandingWhy />
      <LandingCategories />
      <LandingInsights />
      <LandingProcess />
      <LandingConnect />

      <section className="py-16 lg:py-24 border-t hairline">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <h2 className="font-display text-4xl lg:text-5xl text-[#012D76] tracking-tight mb-12">
            Frequently Asked Questions About EEC Sourcing and Procurement Services
          </h2>
          <FaqAccordion idPrefix="home-faq" items={FAQ.map(({ q, a }) => ({ q, a }))} />
          <p className="mt-10 text-sm text-[#3A4759]">
            Still have questions? Email{" "}
            <a href={`mailto:${COMPANY.contactEmail}`} className="text-[#012D76] underline underline-offset-2" data-testid="home-contact-email">{COMPANY.contactEmail}</a>{" "}
            or see <Link href="/contact" className="text-[#012D76] underline underline-offset-2">all contact details</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
