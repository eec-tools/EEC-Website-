import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Mail, Phone, MessageCircle } from "lucide-react";
import { COMPANY } from "@/constants/company";
import { HOME_SERVICES, WHY, INDUSTRIES, INSIGHTS } from "@/constants/siteContent";
import { iconFor } from "@/components/icons";
import FaqAccordion from "@/components/FaqAccordion";

// Homepage sections 3, 5, 6 and 7 (see app/page.jsx for the order). Section 2 is components/SourcingJourney
// and section 4 is components/EngagementModels. Backgrounds follow the brief's colour table.

export function SectionHeading({ title, children, align = "center", id }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <h2 id={id} className="font-display text-4xl tracking-tight text-balance text-[#102C2B] lg:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-lg leading-relaxed text-[#3D524F]">{children}</p>}
    </div>
  );
}

// 3. Our services (White)
export function HomeServiceCards() {
  const s = HOME_SERVICES;
  return (
    <section id="our-services" className="scroll-mt-24 bg-white py-16 lg:py-24" aria-labelledby="our-services-heading" data-testid="services-section">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="our-services-heading" title={s.heading}>{s.subheading}</SectionHeading>
        <ul className="mt-12 flex flex-wrap justify-center gap-6">
          {s.items.map((item) => {
            const Icon = iconFor(item.icon);
            return (
              <li key={item.title} className="flex w-full flex-col border border-[#DFE5DA] bg-white p-8 sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] transition-shadow hover:shadow-[0_18px_36px_-24px_rgba(16,44,43,0.45)]" data-testid="home-service-card">
                <Icon size={28} strokeWidth={1.5} className="text-[#087F68]" aria-hidden="true" />
                <h3 className="mt-6 font-display text-2xl text-[#102C2B]">{item.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-[#3D524F]">{item.body}</p>
                <Link href={item.href} className="eec-btn-secondary mt-8 self-start" aria-label={`Learn more about ${item.title}`}>
                  Learn more <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-12 text-center">
          <Link href={s.cta.href} className="eec-btn-primary" data-testid="home-services-cta">
            {s.cta.label} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// 5a. Why buyers trust EEC (Soft Mist)
export function WhyBuyersTrust() {
  const w = WHY;
  return (
    <section id="why-eec" className="scroll-mt-24 bg-[#F3F5EF] py-16 lg:py-24" aria-labelledby="why-heading" data-testid="why-section">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="why-heading" title={w.heading} />
        <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {w.points.map((p) => {
            const Icon = iconFor(p.icon);
            return (
              <li key={p.title} className="flex gap-5" data-testid="why-point">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-white text-[#087F68]">
                  <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-xl text-[#102C2B]">{p.title}</h3>
                  <p className="mt-2 leading-relaxed text-[#3D524F]">{p.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

// 5b. Our industry expertise (White)
export function HomeIndustries() {
  const c = INDUSTRIES;
  return (
    <section id="industry-expertise" className="scroll-mt-24 bg-white py-16 lg:py-24" aria-labelledby="industry-heading" data-testid="categories-section">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="industry-heading" title={c.heading} />
        <ul className="mt-12 flex flex-wrap justify-center gap-6">
          {c.items.map((item) => (
            <li key={item.slug} className="group w-full overflow-hidden sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] border border-[#DFE5DA] bg-white" data-testid={`landing-category-${item.slug}`}>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F3F5EF]">
                <Image src={item.image} alt={item.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl text-[#102C2B]">{item.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#3D524F]">{item.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-12 text-center">
          <Link href={c.cta.href} className="eec-btn-primary" data-testid="home-industry-cta">
            {c.cta.label} <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

// 5c. Insights, in a shorter format (Soft Mist)
export function HomeInsights() {
  const s = INSIGHTS;
  return (
    <section id="insights" className="scroll-mt-24 bg-[#F3F5EF] py-16 lg:py-20" aria-labelledby="insights-heading" data-testid="insights-section">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="max-w-2xl">
          <h2 id="insights-heading" className="font-display text-4xl tracking-tight text-[#102C2B] lg:text-5xl">{s.heading}</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#3D524F]">{s.description}</p>
        </div>
        <Link href={s.cta.href} className="eec-btn-primary shrink-0" data-testid="insights-cta">
          {s.cta.label} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

// 6. Frequently asked questions (White). `items` come from HOME_FAQ.
export function HomeFaq({ items }) {
  return (
    <section id="faq" className="scroll-mt-24 bg-white py-16 lg:py-24" aria-labelledby="faq-heading" data-testid="faq-section">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <SectionHeading id="faq-heading" title="Frequently asked questions" />
        <div className="mt-12">
          <FaqAccordion
            idPrefix="home-faq"
            items={items.map(({ q, a }) => ({
              q,
              a: <div className="space-y-3">{a.map((p) => <p key={p}>{p}</p>)}</div>,
            }))}
          />
        </div>
      </div>
    </section>
  );
}

// 7. Contact us (Emerald Teal, white text)
export function HomeContact() {
  return (
    <section id="contact-us" className="on-dark scroll-mt-24 bg-[#087F68] py-16 text-white lg:py-24" aria-labelledby="contact-heading" data-testid="connect-section">
      <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
        <h2 id="contact-heading" className="font-display text-4xl tracking-tight text-balance lg:text-5xl">What sourcing challenge can we help you solve?</h2>
        <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed">
          Whether you are exploring a new sourcing opportunity, looking for a specific product, evaluating a supplier or seeking ongoing procurement support, we would be happy to understand your requirements.
        </p>
        <p className="mt-4 text-lg font-medium">You do not need a complete procurement brief to get in touch.</p>
        <Link href="/contact" className="eec-btn-light mt-9" data-testid="connect-cta">
          Discuss your sourcing requirements <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 text-base sm:flex-row sm:gap-10">
          <a href={`mailto:${COMPANY.contactEmail}`} className="inline-flex items-center gap-2.5 underline-offset-4 hover:underline" data-testid="connect-email">
            <Mail size={18} aria-hidden="true" /> {COMPANY.contactEmail}
          </a>
          <a href={COMPANY.phoneHref} className="inline-flex items-center gap-2.5 underline-offset-4 hover:underline" data-testid="connect-phone">
            <Phone size={18} aria-hidden="true" /> {COMPANY.phone}
          </a>
          <a href={COMPANY.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 underline-offset-4 hover:underline" data-testid="connect-whatsapp">
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
