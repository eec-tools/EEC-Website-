import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import TeamSection from "@/components/TeamSection";
import AboutMeFounderSection from "@/components/AboutMeFounderSection";

const PRINCIPLES = [
  "Confidentiality",
  "Integrity",
  "Commercial transparency",
  "Professional accountability",
  "Protection of buyer interests",
];

export default function About() {
  return (
    <div data-testid="about-page">
      <PageHero title="About Elan Exports Consultancy" image="/images/about/about-partnership.jpg" imageAlt="Business partners shaking hands across a table">
        <p>Trusted trade intelligence, local expertise and professional procurement support for global buyers.</p>
      </PageHero>

      <section className="bg-white py-16 lg:py-24" aria-labelledby="who-we-are">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:px-10">
          <h2 id="who-we-are" className="font-display text-3xl tracking-tight text-[#102C2B] lg:col-span-4 lg:text-4xl">Who we are</h2>
          <div className="space-y-6 text-lg leading-relaxed text-[#3D524F] lg:col-span-8">
            <p>
              EEC is a boutique, fee-based sourcing and advisory partner providing trusted trade intelligence and access to vetted suppliers for global buyers, while safeguarding their commercial interests and proprietary information with the highest standards of confidentiality and integrity.
            </p>
            <p>
              Headquartered in Singapore, with sourcing operations in India since 2005, EEC works alongside international procurement teams to support their specific sourcing and purchasing requirements.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#F3F5EF] py-16 lg:py-24" aria-labelledby="mission">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:px-10">
          <h2 id="mission" className="font-display text-3xl tracking-tight text-[#102C2B] lg:col-span-4 lg:text-4xl">Our mission</h2>
          <p className="font-display text-2xl leading-snug text-[#102C2B] lg:col-span-8 lg:text-3xl">
            Help global buyers make informed sourcing decisions through trusted trade intelligence, local expertise and professional procurement support.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24" aria-labelledby="principles">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <h2 id="principles" className="font-display text-3xl tracking-tight text-[#102C2B] lg:text-4xl">Our core principles</h2>
          <ul className="mt-10 grid gap-px border border-[#DFE5DA] bg-[#DFE5DA] sm:grid-cols-2 lg:grid-cols-5">
            {PRINCIPLES.map((p, i) => (
              <li key={p} className="bg-white p-7">
                <span className="font-display text-3xl italic text-[#C8A04A]" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-4 font-display text-xl text-[#102C2B]">{p}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AboutMeFounderSection />
      <TeamSection />

      <section className="bg-[#087F68] py-16 text-white lg:py-20" aria-label="Get in touch">
        <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
          <h2 className="font-display text-3xl tracking-tight lg:text-4xl">Let&apos;s talk about your sourcing.</h2>
          <Link href="/contact" className="eec-btn-light mt-8" data-testid="about-cta">
            Discuss your sourcing requirements <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
