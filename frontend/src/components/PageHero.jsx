import React from "react";
import Image from "next/image";

// Opening block shared by the internal pages: Soft Mist background, Deep Ink heading, an optional photograph.
export default function PageHero({ eyebrow, title, children, image, imageAlt = "", testId }) {
  return (
    <section className="bg-[#F3F5EF] border-b hairline" data-testid={testId}>
      <div className={`mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24 ${image ? "grid items-center gap-12 lg:grid-cols-12" : ""}`}>
        <div className={image ? "lg:col-span-7" : "max-w-3xl"}>
          {eyebrow && <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#087F68]">{eyebrow}</p>}
          <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-[#102C2B] sm:text-5xl lg:text-6xl">{title}</h1>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-[#3D524F] max-w-2xl">{children}</div>
        </div>
        {image && (
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden bg-white">
              <Image src={image} alt={imageAlt} fill priority sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// Bulleted list with Emerald Teal ticks.
export function CheckList({ items, columns = 1 }) {
  return (
    <ul className={`grid gap-x-10 gap-y-4 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed text-[#3D524F]">
          <svg className="mt-1 h-5 w-5 shrink-0 text-[#087F68]" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10.5l4 4 8-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
