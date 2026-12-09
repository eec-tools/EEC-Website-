import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { JOURNEY } from "@/constants/siteContent";
import { iconFor } from "@/components/icons";

// The six-stage sourcing journey: numbered, visually connected cards, each linking to its section.
// Used on the homepage (Discover goes to /contact) and on For Buyers (every stage goes to the
// matching section of the Services page, so `stageHref` lets the caller override a stage's link).
// `children` is the text shown under the cards.
export default function SourcingJourney({ id = "sourcing-journey", stageHref = {}, children, testIdPrefix = "journey" }) {
  const j = JOURNEY;
  return (
    <section id={id} className="scroll-mt-24 bg-[#F3F5EF] py-16 lg:py-24" aria-labelledby={`${id}-heading`} data-testid={`${testIdPrefix}-section`}>
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#087F68]">Elan Exports Consultancy</p>
          <h2 id={`${id}-heading`} className="mt-4 font-display text-4xl tracking-tight text-[#102C2B] text-balance lg:text-5xl">{j.heading}</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#3D524F]">{j.subheading}</p>
        </div>

        <ol className="mt-14 grid gap-0 md:grid-cols-2 md:gap-x-6 md:gap-y-8 lg:grid-cols-3 lg:gap-x-10">
          {j.stages.map((s, i) => {
            const Icon = iconFor(s.icon);
            const href = stageHref[s.name] || s.href;
            const last = i === j.stages.length - 1;
            return (
              <li key={s.step} className="relative flex flex-col">
                <Link
                  href={href}
                  className="eec-journey-card group relative flex h-full flex-col border border-[#DFE5DA] bg-white p-7"
                  data-testid={`${testIdPrefix}-stage-${s.name.toLowerCase()}`}
                  aria-label={`${s.step} ${s.name}: ${s.title}`}
                >
                  <div className="flex items-start">
                    <span className="flex h-12 w-12 items-center justify-center bg-[#F3F5EF] text-[#087F68]">
                      <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#087F68]">{s.step} — {s.name}</p>
                  <h3 className="mt-2 font-display text-2xl leading-snug text-[#102C2B]">{s.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#3D524F]">{s.body}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#087F68]">
                    {s.name === "Discover" && href === "/contact" ? "Start a conversation" : `See ${s.name.toLowerCase()} support`}
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>

                {/* connectors: a chevron between cards on wide screens, a short rail between stacked cards */}
                {!last && (
                  <>
                    <span aria-hidden="true" className="mx-auto block h-6 w-px bg-[#087F68]/40 md:hidden" />
                    {i % 3 !== 2 && (
                      <span aria-hidden="true" className="absolute right-[-2.125rem] top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-[#087F68] bg-[#F3F5EF] text-[#087F68] lg:flex">
                        <ChevronRight size={16} />
                      </span>
                    )}
                    {i % 2 === 0 && (
                      <span aria-hidden="true" className="absolute right-[-1.625rem] top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-[#087F68] bg-[#F3F5EF] text-[#087F68] md:flex lg:hidden">
                        <ChevronRight size={16} />
                      </span>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mx-auto mt-14 max-w-3xl text-center">{children}</div>
      </div>
    </section>
  );
}

export function JourneyClosing() {
  const c = JOURNEY.closing;
  return (
    <>
      <h3 className="font-display text-3xl text-[#102C2B]">{c.heading}</h3>
      <p className="mt-3 leading-relaxed text-[#3D524F]">{c.body}</p>
      <Link href={c.cta.href} className="eec-btn-primary mt-7" data-testid="journey-cta">
        {c.cta.label}
      </Link>
    </>
  );
}
