import React from "react";
import Link from "next/link";
import { ArrowUpRight, LogIn } from "lucide-react";
import PageHero, { CheckList } from "@/components/PageHero";
import SourcingJourney from "@/components/SourcingJourney";
import EngagementModels from "@/components/EngagementModels";
import { SectionHeading } from "@/components/landing/HomeSections";

const WHO = [
  "International retailers",
  "Importers and distributors",
  "Procurement and sourcing teams",
  "Businesses exploring new sourcing markets",
  "Businesses requiring local sourcing support in India",
];

const HOW = [
  "Understand new sourcing markets and opportunities.",
  "Identify suitable manufacturers.",
  "Evaluate potential and existing suppliers.",
  "Compare quotations and commercial information.",
  "Coordinate supplier communication and order-related activities.",
  "Strengthen your existing sourcing capabilities.",
];

// Every stage on this page links to the matching section of the Services page.
const STAGE_LINKS = {
  Discover: "/services#discover",
  Explore: "/services#explore",
  Evaluate: "/services#evaluate",
  Engage: "/services#engage",
  Execute: "/services#execute",
  Grow: "/services#grow",
};

export default function ForBuyers() {
  return (
    <div data-testid="for-buyers-page">
      <PageHero title="Your trusted sourcing and advisory partner." image="/images/buyers/buyers-factory-visit.jpg" imageAlt="Buyer and supplier representatives reviewing production at a factory visit">
        <p>
          EEC works alongside international retailers, importers, distributors and procurement teams to provide trusted trade intelligence, access to vetted suppliers and professional sourcing support.
        </p>
      </PageHero>

      <section className="bg-white py-16 lg:py-20" aria-labelledby="who-heading">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid gap-10 lg:grid-cols-12">
          <h2 id="who-heading" className="font-display text-3xl tracking-tight text-[#102C2B] lg:col-span-4 lg:text-4xl">Who we support</h2>
          <div className="lg:col-span-8"><CheckList items={WHO} /></div>
        </div>
      </section>

      <section className="bg-[#F3F5EF] py-16 lg:py-20" aria-labelledby="how-heading">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid gap-10 lg:grid-cols-12">
          <h2 id="how-heading" className="font-display text-3xl tracking-tight text-[#102C2B] lg:col-span-4 lg:text-4xl">How we support your business</h2>
          <div className="lg:col-span-8"><CheckList items={HOW} /></div>
        </div>
      </section>

      <SourcingJourney id="buyers-journey" stageHref={STAGE_LINKS} testIdPrefix="buyers-journey">
        <p className="leading-relaxed text-[#3D524F] text-lg">
          You can engage EEC at any stage of your sourcing journey. Your procurement team retains control of supplier selection and purchasing decisions.
        </p>
      </SourcingJourney>

      <EngagementModels id="commercial-approach" heading="Our commercial approach" />

      <section className="bg-white py-16 lg:py-20" aria-label="Next steps">
        <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
          <SectionHeading title="Ready to take the next step?" />
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link href="/services" className="eec-btn-primary" data-testid="buyers-cta-services">
              Explore our services <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="eec-btn-secondary" data-testid="buyers-cta-contact">
              Discuss your sourcing requirements
            </Link>
            <Link href="/login" className="eec-btn-secondary" data-testid="buyers-cta-login">
              <LogIn size={16} aria-hidden="true" /> Buyer Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
