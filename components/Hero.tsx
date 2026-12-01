import Link from "next/link";
import Image from "next/image";
import { Check, ArrowRight, MessageCircle, Tag } from "lucide-react";
import { waLink } from "@/lib/utils";
import { getSharedCompany } from "@/lib/catalog-storage";
import FeaturedHighlights from "@/components/FeaturedHighlights";
import type { Promotion } from "@/lib/promotions";

const trustPoints = [
  "National agent for Super Deal & Deluxe",
  "Official ZATCA tax invoicing & VAT compliant",
  "Two Al-Malaz distribution showrooms in Riyadh",
  "Master carton wholesale rates for bulk orders",
];

export default async function Hero({ promotions }: { promotions: Promotion[] }) {
  const company = await getSharedCompany();
  const banner = promotions.find((item) => item.active && item.showInBanner);
  return (
    <section className="bg-white border-b border-slate-200">
      <div className="container-x py-10 sm:py-14 lg:py-16">
        {banner && <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            {banner.imageUrl ? <Image unoptimized src={banner.imageUrl} alt={banner.imageAlt || ""} width={80} height={80} className="h-16 w-16 shrink-0 rounded-lg object-contain" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-200 text-amber-900"><Tag className="h-5 w-5" aria-hidden="true" /></span>}
            <div>
              <p className="text-lg font-extrabold text-slate-900">{banner.title}</p>
              <p className="text-sm text-slate-700">{banner.description}</p>
            </div>
          </div>
          <Link href={banner.href} className="btn-primary shrink-0">{banner.buttonLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>}
        <FeaturedHighlights promotions={promotions} />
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

          {/* Right Column: ProDesk showroom and distribution hub */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-slate-100">
                <Image
                  src="/hero-stationery-home-v2.png"
                  alt="ProDesk office stationery products and warehouse inventory"
                  width={1200}
                  height={800}
                  className="h-full w-full object-cover"
                  loading="eager"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />
              </div>

              <div className="flex items-center justify-between p-3 text-xs text-slate-600">
                <div>
                  <p className="font-bold text-slate-900">ProDesk Showroom &amp; Distribution Hub</p>
                  <p className="text-slate-500">Talha Bin Malik St &amp; Al Hawari, Riyadh</p>
                </div>
                <Link href="/contact" className="font-semibold text-brand hover:underline">View Location →</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
