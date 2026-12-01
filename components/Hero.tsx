import Link from "next/link";
import { Check, ArrowRight, MessageCircle, Tag } from "lucide-react";
import { waLink } from "@/lib/utils";
import { getSharedCompany } from "@/lib/catalog-storage";
import ProductPhoto from "@/components/ProductPhoto";
import FeaturedHighlights from "@/components/FeaturedHighlights";
import type { Product } from "@/types";

const trustPoints = [
  "National agent for Super Deal & Deluxe",
  "Official ZATCA tax invoicing & VAT compliant",
  "Two Al-Malaz distribution showrooms in Riyadh",
  "Master carton wholesale rates for bulk orders",
];

export default async function Hero({ featuredProducts, imageOverrides }: { featuredProducts: Product[]; imageOverrides: Record<string, string> }) {
  const company = await getSharedCompany();
  return (
    <section className="bg-white border-b border-slate-200">
      <div className="container-x py-10 sm:py-14 lg:py-16">
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-200 text-amber-900"><Tag className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <p className="text-lg font-extrabold text-slate-900">Get 10% off with Super Deal</p>
              <p className="text-sm text-slate-700">Contact Super Deal through this website to request your 10% discount.</p>
            </div>
          </div>
          <Link href="/enquiry?offer=super-deal" className="btn-primary shrink-0">Contact us for the offer <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <FeaturedHighlights />
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Business Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Wholesale Office &amp; School Stationery in Riyadh
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              ProDesk is a wholesale stationery supplier in Riyadh, serving businesses, schools, universities, and retailers across Saudi Arabia with quality office and school stationery. Authorized distributor of <strong><Link href="/brands/super-deal" className="hover:text-brand hover:underline">Super Deal</Link></strong> and <strong>Deluxe</strong>, with our in-house brand <strong>Azmak</strong>.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/products" className="btn-primary">
                <span>Browse Full Catalogue</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link href="/enquiry" className="btn-outline">
                Request a Wholesale Quote
              </Link>

              <a
                href={waLink(undefined, company.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Clear Business Trust Points */}
            <div className="pt-6 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-700">
                {trustPoints.map((point) => (
                  <div key={point} className="flex items-center gap-2">
                    <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </div>
                    <span className="font-medium">{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: featured products visible on arrival */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-widest text-brand">Featured products</p><p className="mt-1 text-sm text-slate-600">Explore our stationery range</p></div>
                <Link href="/products" className="shrink-0 text-xs font-bold text-brand hover:underline">See all <span aria-hidden="true">→</span></Link>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {featuredProducts.map((product) => (
                  <Link key={product.slug} href={`/products/${product.slug}`} className="group min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 transition-colors hover:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                    <div aria-hidden="true" className="relative aspect-square overflow-hidden rounded-lg bg-white">
                      <ProductPhoto slug={product.slug} name={product.name} src={imageOverrides[product.slug]} className="absolute inset-0 transition-transform group-hover:scale-105" />
                    </div>
                    <p className="mt-2 line-clamp-2 min-h-8 text-[11px] font-semibold leading-4 text-slate-800 sm:text-xs">{product.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
