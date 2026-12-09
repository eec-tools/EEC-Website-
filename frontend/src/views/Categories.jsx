import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { INDUSTRIES, contactHref } from "@/constants/siteContent";

// Industry Expertise (the page keeps its /categories URL). Five categories with the existing photographs.
export default function Categories() {
  const c = INDUSTRIES;
  return (
    <div data-testid="categories-page">
      <PageHero title={c.pageHeading}>
        <p>{c.intro}</p>
      </PageHero>

      <section className="bg-white py-16 lg:py-24" aria-label="Industries">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <ul className="flex flex-wrap justify-center gap-8">
            {c.items.map((item, i) => (
              <li key={item.slug} id={item.slug} className="group flex w-full scroll-mt-32 flex-col overflow-hidden sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)] border border-[#DFE5DA] bg-white" data-testid={`category-item-${item.slug}`}>
                <Link href={`/categories/${item.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F3F5EF]" tabIndex={-1} aria-hidden="true">
                  <Image src={item.image} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </Link>
                <div className="flex flex-1 flex-col p-7">
                  <p className="font-display text-sm italic text-[#087F68]" aria-hidden="true">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-1 font-display text-2xl text-[#102C2B]">
                    <Link href={`/categories/${item.slug}`} className="hover:text-[#087F68]" data-testid={`category-link-${item.slug}`}>{item.name}</Link>
                  </h2>
                  <p className="mt-3 flex-1 leading-relaxed text-[#3D524F]">{item.body}</p>
                  <Link
                    href={contactHref({ industry: item.industry })}
                    className="eec-btn-primary mt-7 self-start"
                    data-testid={`category-cta-${item.slug}`}
                  >
                    Share your product requirements <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-12 max-w-3xl text-center text-lg leading-relaxed text-[#3D524F]">{c.note}</p>
        </div>
      </section>
    </div>
  );
}
