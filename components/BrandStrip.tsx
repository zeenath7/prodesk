import Link from "next/link";
import Image from "next/image";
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
  const catalogueBrands = new Set(brands.map((brand) => brand.name));

  return (
    <section aria-label="Explore our brands" className="overflow-hidden border-y border-slate-200 bg-white py-5">
      <div className="container-x mb-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">Explore our brands</h2>
      </div>
      <div className="brand-marquee">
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
