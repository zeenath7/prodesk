"use client";

import { useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import type { Brand } from "@/types";

export default function BrandStrip({ brands }: { brands: Brand[] }) {
  const [paused, setPaused] = useState(false);

  return (
    <section aria-label="Explore our brands" className="overflow-hidden border-y border-slate-200 bg-white py-5">
      <div className="container-x mb-4 flex items-center justify-between gap-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Explore our brands</h2>
        <button type="button" onClick={() => setPaused((value) => !value)} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand" aria-label={paused ? "Resume brand scrolling" : "Pause brand scrolling"} aria-pressed={paused}>
          {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <div className={`brand-marquee overflow-x-auto ${paused ? "brand-marquee-paused" : ""}`}>
        <div className="brand-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="brand-marquee-group" aria-hidden={copy === 1 ? true : undefined}>
              {brands.map((brand) => (
                <Link key={brand.name} href={`/products?brand=${encodeURIComponent(brand.name)}`} tabIndex={copy === 1 ? -1 : undefined} className="flex min-h-16 w-56 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 text-center text-lg font-extrabold text-slate-800 transition-colors hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                  {brand.name}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
