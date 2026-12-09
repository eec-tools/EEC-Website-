import React from "react";
import { ENGAGEMENT } from "@/constants/siteContent";
import { iconFor } from "@/components/icons";

// The three flexible engagement models. Same block on the homepage, For Buyers ("Our commercial
// approach") and Services. Deep Ink band with Soft Mist text. No prices or commission percentages.
export default function EngagementModels({ id = "engagement-models", heading, subheading }) {
  const e = ENGAGEMENT;
  return (
    <section id={id} className="on-dark scroll-mt-24 bg-[#102C2B] py-16 text-[#F3F5EF] lg:py-24" aria-labelledby={`${id}-heading`} data-testid="engagement-section">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id={`${id}-heading`} className="font-display text-4xl tracking-tight lg:text-5xl">{heading || e.heading}</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#F3F5EF]/85">{subheading || e.subheading}</p>
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {e.models.map((m) => {
            const Icon = iconFor(m.icon);
            return (
              <li key={m.title} className="border border-[#F3F5EF]/20 bg-[#F3F5EF]/[0.04] p-8" data-testid="engagement-model">
                <Icon size={28} strokeWidth={1.5} className="text-[#A5D65C]" aria-hidden="true" />
                <h3 className="mt-6 font-display text-2xl text-[#F3F5EF]">{m.title}</h3>
                <p className="mt-3 leading-relaxed text-[#F3F5EF]/85">{m.body}</p>
              </li>
            );
          })}
        </ul>
        <p className="mx-auto mt-10 max-w-3xl text-center leading-relaxed text-[#F3F5EF]/90">{e.note}</p>
      </div>
    </section>
  );
}
