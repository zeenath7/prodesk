import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Promotion } from "@/lib/promotions";

export default function FeaturedHighlights({ promotions }: { promotions: Promotion[] }) {
  const highlights = promotions.filter((item) => item.active && item.showInHighlights);
  if (!highlights.length) return null;
  return (
    <section aria-labelledby="highlights-title" className="mb-10 sm:mb-12">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">Product highlights</p>
          <h2 id="highlights-title" className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">Featured this season</h2>
        </div>
        <span className="shrink-0 text-xs text-slate-500 sm:hidden">Swipe to browse <span aria-hidden="true">→</span></span>
      </div>
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0" tabIndex={0} aria-label="Featured product images">
        {highlights.map((item, index) => (
          <article key={item.id} className="min-w-[86%] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:min-w-0">
            <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" aria-label={`View full image of ${item.title}`} className="block overflow-hidden bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
              <Image unoptimized src={item.imageUrl} alt={item.imageAlt} width={1600} height={1300} sizes="(max-width: 640px) 86vw, (max-width: 1280px) 45vw, 570px" loading={index === 0 ? "eager" : "lazy"} className="h-64 w-full object-contain sm:h-72 lg:h-96" />
            </a>
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:p-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">{item.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{item.description}</p>
              </div>
              <Link href={item.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                {item.buttonLabel} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
