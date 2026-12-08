import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Wheat, Apple, BedDouble, Shirt, Fish, Package } from "lucide-react";
import {
  LANDING_HERO,
  LANDING_STAGES_INTRO,
  LANDING_STAGES,
  LANDING_WHY,
  LANDING_CATEGORIES,
  LANDING_INSIGHTS,
  LANDING_PROCESS,
} from "@/constants/landing";
import { COMPANY } from "@/constants/company";

const CATEGORY_ICONS = { Wheat, Apple, BedDouble, Shirt, Fish, Package };

export function LandingHero() {
  const h = LANDING_HERO;
  return (
    <section className="relative overflow-hidden grain pt-10 lg:pt-16" data-testid="hero-section">
      <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-[rgba(201,162,75,0.06)] to-transparent pointer-events-none" />
      <div className="mx-auto max-w-7xl px-5 lg:px-10 pb-16 lg:pb-24 relative">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <span className="overline">{h.eyebrow}</span>
            <h1 className="font-display text-[44px] leading-[1.04] sm:text-6xl lg:text-7xl mt-6 text-[#012D76] tracking-tight">
              {h.title}
            </h1>
            <p className="mt-6 font-display text-xl lg:text-2xl italic text-[#8A6F2B]">{h.tagline}</p>
            <p className="mt-6 text-base lg:text-lg text-[#3A4759] leading-relaxed max-w-2xl">{h.body}</p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3">
              <a href={h.cta.href} className="eec-btn-primary group" data-testid="hero-cta-discuss">
                {h.cta.label}
                <ArrowUpRight size={16} className="ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
              <a href="#how-we-support" className="eec-btn-secondary" data-testid="hero-cta-how">
                See how we support buyers
              </a>
            </div>
            <p className="mt-8 text-xs text-[#6B7280]">{h.footnote}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="absolute -top-5 -left-5 w-28 h-28 border border-[#C9A23F]/50 pointer-events-none" aria-hidden="true" />
              <img
                src={h.image}
                alt={h.imageAlt}
                width="1400"
                height="1600"
                decoding="async"
                fetchPriority="high"
                className="w-full h-[360px] lg:h-[500px] object-cover grayscale-[10%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stage({ stage, index }) {
  const flip = index % 2 === 1;
  const tint = index % 2 === 0 ? "bg-white" : "bg-[#F5F9FC]";
  return (
    <section id={stage.id} className={`${tint} py-16 lg:py-24 border-t hairline scroll-mt-20`} data-testid={`stage-${stage.id}`}>
      <div className="mx-auto max-w-7xl px-5 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className={`lg:col-span-5 ${flip ? "lg:order-2" : ""}`}>
          <div className="relative lg:sticky lg:top-28">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#EFF4F9]">
              <Image
                src={stage.image}
                alt={stage.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover grayscale-[10%]"
              />
            </div>
            <div className="mt-4 border-l-2 border-[#C9A23F] pl-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6F2B] font-semibold">You may be here if</p>
              <p className="mt-1.5 text-sm text-[#3A4759] leading-relaxed">{stage.situation}</p>
            </div>
          </div>
        </div>

        <div className={`lg:col-span-7 ${flip ? "lg:order-1" : ""}`}>
          <div className="flex items-center gap-3">
            <span className="font-display italic text-3xl text-[#C9A23F]">{stage.step}</span>
            <span className="overline">{stage.nav}</span>
          </div>
          <h2 className="font-display text-3xl lg:text-5xl text-[#012D76] tracking-tight mt-5">{stage.heading}</h2>
          <p className="mt-4 font-display text-xl italic text-[#8A6F2B]">{stage.lead}</p>
          <div className="mt-6 space-y-4 text-[#3A4759] leading-relaxed max-w-2xl">
            {stage.intro.map((p) => <p key={p}>{p}</p>)}
          </div>

          <p className="mt-8 text-xs uppercase tracking-[0.18em] text-[#012D76] font-semibold">{stage.helpHeading}</p>
          <ul className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-3 max-w-2xl">
            {stage.help.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-[#3A4759] leading-relaxed">
                <Check size={16} className="mt-0.5 shrink-0 text-[#8A6F2B]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <p className="mt-8 text-[#3A4759] leading-relaxed max-w-2xl">{stage.close}</p>
          <Link href={stage.cta.href} className="eec-btn-primary group mt-8" data-testid={`stage-cta-${stage.id}`}>
            {stage.cta.label}
            <ArrowUpRight size={16} className="ml-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function LandingStages() {
  const intro = LANDING_STAGES_INTRO;
  return (
    <div id="how-we-support" className="scroll-mt-20">
      <section className="py-14 lg:py-20 border-t hairline" data-testid="stages-intro">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <span className="overline">{intro.overline}</span>
          <h2 className="font-display text-4xl lg:text-5xl text-[#012D76] tracking-tight mt-5 max-w-3xl">{intro.heading}</h2>
          <p className="mt-4 text-[#3A4759] max-w-xl">{intro.body}</p>
          <nav aria-label="Sourcing stages" className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#E5EBF2]">
            {LANDING_STAGES.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="group bg-white hover:bg-[#F5F9FC] transition-colors p-5 lg:p-6" data-testid={`stage-nav-${s.id}`}>
                <span className="font-display italic text-2xl text-[#C9A23F]">{s.step}</span>
                <span className="block mt-2 font-display text-lg text-[#012D76]">{s.nav}</span>
                <span className="block mt-2 text-sm text-[#3A4759] leading-relaxed">{s.situation}</span>
              </a>
            ))}
          </nav>
        </div>
      </section>
      {LANDING_STAGES.map((s, i) => <Stage key={s.id} stage={s} index={i} />)}
    </div>
  );
}

export function LandingWhy() {
  const w = LANDING_WHY;
  return (
    <section className="bg-[#012D76] text-white py-16 lg:py-24 grain" data-testid="why-section">
      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 border border-white/20 text-[11px] uppercase tracking-[0.22em] text-white/80 bg-white/[0.03]">
          <span className="h-1 w-1 rounded-full bg-[#C9A23F]" aria-hidden="true" />
          {w.overline}
        </span>
        <h2 className="font-display text-4xl lg:text-5xl mt-5 tracking-tight max-w-3xl">{w.heading}</h2>
        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10">
          {w.points.map((p) => (
            <div key={p.title} className="bg-[#012D76] p-7 lg:p-9">
              <h3 className="font-display text-2xl text-[#E7C873]">{p.title}</h3>
              <p className="mt-3 text-sm text-white/75 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LandingCategories() {
  const c = LANDING_CATEGORIES;
  return (
    <section className="py-16 lg:py-24" data-testid="categories-section">
      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        <span className="overline">{c.overline}</span>
        <h2 className="font-display text-4xl lg:text-5xl text-[#012D76] tracking-tight mt-5 max-w-3xl">{c.heading}</h2>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#E5EBF2]">
          {c.items.map((item) => {
            const Icon = CATEGORY_ICONS[item.icon] || Package;
            return (
              <div key={item.name} className="bg-white p-6 lg:p-8" data-testid={`landing-category-${item.name.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#EFF4F9] mb-6">
                  {item.image ? (
                    <Image src={item.image} alt={item.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover grayscale-[10%]" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#012D76] to-[#1B4A99]" aria-hidden="true">
                      <Icon size={56} strokeWidth={1.25} className="text-[#E7C873]" />
                    </div>
                  )}
                </div>
                <h3 className="font-display text-2xl text-[#012D76]">{item.name}</h3>
                <p className="mt-2 text-sm text-[#3A4759] leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-sm italic text-[#3A4759] max-w-2xl">{c.note}</p>
      </div>
    </section>
  );
}

export function LandingInsights() {
  const s = LANDING_INSIGHTS;
  return (
    <section className="py-16 lg:py-24 border-t hairline bg-[#F5F9FC]" data-testid="insights-section">
      <div className="mx-auto max-w-7xl px-5 lg:px-10 grid lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-7">
          <span className="overline">{s.overline}</span>
          <h2 className="font-display text-4xl lg:text-5xl text-[#012D76] tracking-tight mt-5">{s.heading}</h2>
          <div className="mt-6 space-y-4 text-[#3A4759] leading-relaxed max-w-2xl">
            {s.body.map((p) => <p key={p}>{p}</p>)}
          </div>
          <a
            href={COMPANY.linkedinCompanyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="eec-btn-secondary group mt-8"
            data-testid="insights-cta"
          >
            {s.cta.label}
            <ArrowUpRight size={16} className="ml-1" aria-hidden="true" />
          </a>
        </div>
        <div className="lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.18em] text-[#8A6F2B] font-semibold">Explore</p>
          <ul className="mt-4 divide-y divide-[#E5EBF2] border-y border-[#E5EBF2]">
            {s.topics.map((t) => (
              <li key={t} className="py-4 text-[#012D76] font-display text-lg leading-snug">{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function LandingProcess() {
  const p = LANDING_PROCESS;
  return (
    <section className="py-16 lg:py-24 border-t hairline" data-testid="process-section">
      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        <span className="overline">{p.overline}</span>
        <h2 className="font-display text-4xl lg:text-5xl text-[#012D76] tracking-tight mt-5 max-w-3xl">{p.heading}</h2>
        <ol className="mt-12 grid md:grid-cols-2 lg:grid-cols-5 gap-px bg-[#E5EBF2]">
          {p.steps.map((s) => (
            <li key={s.n} className="bg-white p-7" data-testid={`process-step-${s.n}`}>
              <span className="font-display italic text-3xl text-[#C9A23F]">{s.n}</span>
              <h3 className="font-display text-2xl text-[#012D76] mt-6">{s.title}</h3>
              <p className="mt-3 text-sm text-[#3A4759] leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
