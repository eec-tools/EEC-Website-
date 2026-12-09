import React from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import PageHero, { CheckList } from "@/components/PageHero";
import EngagementModels from "@/components/EngagementModels";
import { SectionHeading } from "@/components/landing/HomeSections";
import { SERVICES_PAGE, SERVICE_STAGES } from "@/constants/serviceStages";
import { BUYER_OFFERS } from "@/constants/services";
import { contactHref } from "@/constants/siteContent";

// A service EEC already offers, linked from the stage it belongs to (the Supplier Background Check
// under Supplier Evaluation, the India Sourcing Feasibility Snapshot under Trade Intelligence).
function RetainedOffer({ offerId }) {
  const offer = BUYER_OFFERS.find((o) => o.id === offerId);
  if (!offer) return null;
  return (
    <aside id={`offer-${offer.id}`} className="mt-8 scroll-mt-28 border border-[#087F68]/35 bg-[#F3F5EF] p-6 lg:p-7" data-testid={`retained-offer-${offer.id}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#087F68]">Available as a defined service</p>
      <h4 className="mt-2 font-display text-2xl text-[#102C2B]">{offer.title}</h4>
      <p className="mt-3 leading-relaxed text-[#3D524F]">{offer.intro}</p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {offer.facts.map((f) => (
          <li key={f} className="border border-[#DFE5DA] bg-white px-3 py-1 text-xs uppercase tracking-[0.1em] text-[#102C2B]">{f}</li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-[#3D524F]">{offer.important}</p>
      <Link href={offer.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#087F68] underline-offset-4 hover:underline" data-testid={`retained-offer-link-${offer.id}`}>
        Learn more about the {offer.title} <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </aside>
  );
}

function ServiceBlock({ block, heading }) {
  return (
    <>
      {heading}
      <h4 className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#087F68]">What we provide</h4>
      <div className="mt-4"><CheckList items={block.provide} columns={block.provide.length > 5 ? 2 : 1} /></div>
      {block.model && (
        <p className="mt-6 leading-relaxed text-[#3D524F]"><strong className="font-semibold text-[#102C2B]">Commercial model:</strong> {block.model}</p>
      )}
      {block.deliverable && (
        <p className="mt-6 leading-relaxed text-[#3D524F]"><strong className="font-semibold text-[#102C2B]">Deliverable:</strong> {block.deliverable}</p>
      )}
      {block.retained && <RetainedOffer offerId={block.retained} />}
      <Link href={block.cta.href} className="eec-btn-primary mt-8" data-testid={`service-cta-${block.anchor || block.service.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
        {block.cta.label} <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </>
  );
}

export default function Services() {
  return (
    <div data-testid="services-page">
      <PageHero title={SERVICES_PAGE.heading} testId="services-hero">
        {SERVICES_PAGE.intro.map((p) => <p key={p}>{p}</p>)}
      </PageHero>

      {/* quick jump to each of the six stages */}
      <nav aria-label="Service stages" className="sticky top-20 z-40 border-b hairline bg-white/[0.985] backdrop-blur md:top-28 lg:top-32">
        <ul className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-6 py-3 lg:px-10 scrollbar-hide">
          {SERVICE_STAGES.map((s) => (
            <li key={s.anchor} className="shrink-0">
              <a href={`#${s.anchor}`} className="inline-flex min-h-[44px] items-center gap-2 px-3 text-sm text-[#3D524F] hover:text-[#087F68]" data-testid={`services-jump-${s.anchor}`}>
                <span className="font-display italic text-[#C8A04A]" aria-hidden="true">{s.step}</span> {s.stage}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {SERVICE_STAGES.map((s, i) => {
        const bg = i % 2 === 0 ? "bg-white" : "bg-[#F3F5EF]";
        return (
          <section key={s.anchor} id={s.anchor} className={`${bg} scroll-mt-52 py-16 lg:py-24`} aria-labelledby={`${s.anchor}-heading`} data-testid={`stage-${s.anchor}`}>
            <div className="mx-auto max-w-7xl px-6 lg:px-10 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-display text-6xl italic leading-none text-[#C8A04A]" aria-hidden="true">{s.step}</p>
                <h2 id={`${s.anchor}-heading`} className="mt-4 font-display text-4xl tracking-tight text-[#102C2B]">
                  <span className="sr-only">{s.step} — </span>{s.stage}
                </h2>
                {s.service && <p className="mt-3 text-lg font-medium text-[#087F68]">{s.service}</p>}
              </div>

              <div className="lg:col-span-8">
                {s.subsections ? (
                  <div className="space-y-14">
                    {s.subsections.map((sub) => (
                      <div key={sub.anchor} id={sub.anchor} className="scroll-mt-52" data-testid={`stage-${sub.anchor}`}>
                        <ServiceBlock
                          block={sub}
                          heading={
                            <h3 className="font-display text-3xl text-[#102C2B]">
                              <span className="mr-3 text-[#C8A04A]">{sub.letter}.</span>{sub.service}
                            </h3>
                          }
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <ServiceBlock block={s} heading={<h3 className="sr-only">{s.service}</h3>} />
                )}
              </div>
            </div>
          </section>
        );
      })}

      <EngagementModels id="engagement-models" />

      <section className="bg-white py-16 lg:py-20" aria-label="Get in touch">
        <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
          <SectionHeading title="Not sure which service you need?">
            Start with a complimentary initial discussion. You do not need a complete procurement brief to get in touch.
          </SectionHeading>
          <Link href={contactHref({ service: "initial-sourcing-discussion" })} className="eec-btn-primary mt-8" data-testid="services-cta-contact">
            Discuss your sourcing requirements <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
