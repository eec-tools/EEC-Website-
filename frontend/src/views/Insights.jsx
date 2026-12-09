"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Newspaper } from "lucide-react";
import { COMPANY } from "@/constants/company";
import { INSIGHTS } from "@/constants/siteContent";
import { ARTICLES, articleHref, isExternal } from "@/constants/insights";
import ShareButtons from "@/components/ShareButtons";

const ALL = "All";
const fmtDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function Insights() {
  const [active, setActive] = useState(ALL);
  const shown = useMemo(() => (active === ALL ? ARTICLES : ARTICLES.filter((a) => a.category === active)), [active]);
  const filters = [ALL, ...INSIGHTS.categories];

  return (
    <div data-testid="insights-page">
      <section className="border-b hairline bg-[#F3F5EF]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
          <h1 className="font-display text-4xl leading-[1.1] tracking-tight text-[#102C2B] sm:text-5xl lg:text-6xl">{INSIGHTS.pageHeading}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#3D524F]">{INSIGHTS.pageIntro}</p>
        </div>
      </section>

      <section className="bg-[#F3F5EF] pb-20 pt-10 lg:pb-28" aria-label="Articles">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div role="group" aria-label="Filter articles by category" className="flex flex-wrap gap-2" data-testid="insights-filters">
            {filters.map((f) => {
              const on = f === active;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setActive(f)}
                  aria-pressed={on}
                  className={`min-h-[44px] border px-4 text-sm transition-colors ${
                    on ? "border-[#087F68] bg-[#087F68] text-white" : "border-[#102C2B]/25 bg-white text-[#102C2B] hover:border-[#087F68]"
                  }`}
                >
                  {f.replace(/\.$/, "")}
                </button>
              );
            })}
          </div>

          {shown.length > 0 ? (
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3" data-testid="insights-list">
              {shown.map((a) => (
                <li key={a.slug} className="flex flex-col overflow-hidden border border-[#DFE5DA] bg-white" data-testid="insight-card">
                  <div className="relative aspect-[16/10] bg-[#102C2B]">
                    {a.image ? (
                      <Image src={a.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center" aria-hidden="true">
                        <Newspaper size={44} strokeWidth={1.2} className="text-[#A5D65C]" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#087F68]">
                      <time dateTime={a.date}>{fmtDate(a.date)}</time>
                      <span aria-hidden="true"> · </span>
                      {a.category.replace(/\.$/, "")}
                    </p>
                    <h2 className="mt-3 font-display text-2xl leading-snug text-[#102C2B]">{a.title}</h2>
                    <p className="mt-3 flex-1 leading-relaxed text-[#3D524F]">{a.description}</p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <Link
                        href={articleHref(a)}
                        className="eec-btn-primary"
                        {...(isExternal(a) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        aria-label={`Read more: ${a.title}`}
                      >
                        Read more <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      <ShareButtons compact title={a.title} url={isExternal(a) ? a.url : `${COMPANY.websiteUrl}/insights/${a.slug}`} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-10 border border-[#DFE5DA] bg-white p-10 text-center lg:p-16" data-testid="insights-empty">
              <Newspaper size={36} strokeWidth={1.3} className="mx-auto text-[#087F68]" aria-hidden="true" />
              <h2 className="mt-5 font-display text-3xl text-[#102C2B]">
                {ARTICLES.length === 0 ? "Our first insights are on their way." : "No articles in this category yet."}
              </h2>
              <p className="mx-auto mt-4 max-w-xl leading-relaxed text-[#3D524F]">
                {ARTICLES.length === 0
                  ? "We are preparing practical articles on international trade, manufacturing, supplier selection and procurement. In the meantime, follow EEC on LinkedIn for regular updates."
                  : "Try another category, or view all articles."}
              </p>
              {ARTICLES.length === 0 ? (
                <a href={COMPANY.linkedinCompanyUrl} target="_blank" rel="noopener noreferrer" className="eec-btn-primary mt-8">
                  Follow EEC on LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ) : (
                <button type="button" onClick={() => setActive(ALL)} className="eec-btn-primary mt-8">View all articles</button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
