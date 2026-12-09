import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ARTICLES } from "@/constants/insights";
import ShareButtons from "@/components/ShareButtons";

// An article published on this site: an entry in constants/insights.js with a `body` and no external `url`.
const onSite = () => ARTICLES.filter((a) => a.body?.length && !a.url);

export const dynamicParams = false;

export async function generateStaticParams() {
  // Next.js needs at least one entry to build a dynamic route. With no articles yet, a placeholder keeps the
  // build working; the page 404s for it.
  const list = onSite();
  return list.length ? list.map((a) => ({ slug: a.slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props) {
  const { slug } = await props.params;
  const a = onSite().find((x) => x.slug === slug);
  if (!a) return {};
  return {
    title: `${a.title} | EEC Insights`,
    description: a.description,
    alternates: { canonical: `https://eectrade.com/insights/${a.slug}` },
    openGraph: { type: "article", siteName: "Elan Exports Consultancy", title: a.title, description: a.description, url: `https://eectrade.com/insights/${a.slug}`, publishedTime: a.date },
  };
}

export default async function ArticlePage(props) {
  const { slug } = await props.params;
  const a = onSite().find((x) => x.slug === slug);
  if (!a) notFound();
  const url = `https://eectrade.com/insights/${a.slug}`;
  return (
    <article className="bg-white" data-testid="insight-article">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            description: a.description,
            datePublished: a.date,
            author: { "@type": "Organization", name: "Elan Exports Consultancy" },
            publisher: { "@type": "Organization", name: "Elan Exports Consultancy Pte. Ltd.", logo: { "@type": "ImageObject", url: "https://eectrade.com/eec-logo.png" } },
            mainEntityOfPage: url,
          }),
        }}
      />
      <div className="mx-auto max-w-3xl px-6 py-14 lg:py-20">
        <Link href="/insights" className="inline-flex items-center gap-2 text-sm font-medium text-[#087F68] hover:underline">
          <ArrowLeft size={15} aria-hidden="true" /> All insights
        </Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-[#087F68]">
          <time dateTime={a.date}>{new Date(`${a.date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
          <span aria-hidden="true"> · </span>{a.category.replace(/\.$/, "")}
        </p>
        <h1 className="mt-3 font-display text-4xl leading-[1.1] tracking-tight text-[#102C2B] sm:text-5xl">{a.title}</h1>
        {a.image && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden bg-[#F3F5EF]">
            <Image src={a.image} alt="" fill priority sizes="768px" className="object-cover" />
          </div>
        )}
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-[#3D524F]">
          {a.body.map((p) => <p key={p}>{p}</p>)}
        </div>
        <div className="mt-12 border-t hairline pt-6"><ShareButtons url={url} title={a.title} /></div>
        <Link href="/contact" className="eec-btn-primary mt-10">Discuss your sourcing requirements <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}
