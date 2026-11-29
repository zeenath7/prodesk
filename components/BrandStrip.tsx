"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { Brand } from "@/types";

// Wordmarks follow the supplied reference. Only catalogue brands link to product filters.
const brandLogos = [
  { name: "Azmak", image: "/brands/azmak.svg" },
  { name: "Dell", image: "/brands/dell.svg" },
  { name: "3M", image: "/brands/3m.svg" },
  { name: "Super Deal", image: "/brands/super-deal.svg" },
  { name: "Deluxe", image: "/brands/deluxe.svg" },
  { name: "deli", image: "/brands/deli.svg" },
  { name: "Casio", image: "/brands/casio.svg" },
  { name: "ROCO", image: "/brands/roco.svg" },
  { name: "uni-ball", image: "/brands/uni-ball.svg" },
  { name: "HP", image: "/brands/hp.svg" },
];

export default function BrandStrip({ brands }: { brands: Brand[] }) {
  const [paused, setPaused] = useState(false);
  const catalogueBrands = new Set(brands.map((brand) => brand.name));

  return (
    <section aria-label="Explore our brands" className="overflow-hidden border-y border-slate-200 bg-white py-5">
      <div className="container-x mb-4 flex items-center justify-between gap-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Explore our brands</h2>
        <button type="button" onClick={() => setPaused((value) => !value)} className="brand-marquee-control hidden min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand md:inline-flex" aria-label={paused ? "Resume brand scrolling" : "Pause brand scrolling"} aria-pressed={paused}>
          {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <div className={`brand-marquee ${paused ? "brand-marquee-paused" : ""}`}>
        <div className="brand-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="brand-marquee-group" aria-hidden={copy === 1 ? true : undefined}>
              {brandLogos.map((brand) => {
                const logo = <Image src={brand.image} alt={brand.name} width={160} height={64} className="h-12 w-32 object-contain sm:h-14 sm:w-36" />;
                return catalogueBrands.has(brand.name) ? (
                  <Link key={brand.name} href={`/products?brand=${encodeURIComponent(brand.name)}`} tabIndex={copy === 1 ? -1 : undefined} className="brand-marquee-item rounded-lg transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                    {logo}
                  </Link>
                ) : (
                  <span key={brand.name} className="brand-marquee-item">{logo}</span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
