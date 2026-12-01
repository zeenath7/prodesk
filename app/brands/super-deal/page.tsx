import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProductGrid from "@/components/ProductGrid";
import { getSharedProducts } from "@/lib/catalog-storage";
import { getProductImageMap } from "@/lib/product-images";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Super Deal Products | ProDesk Office Stationery Riyadh",
  description: "Explore Super Deal stationery and office supplies available from ProDesk in Riyadh. Browse products and request wholesale pricing.",
  alternates: { canonical: "/brands/super-deal" },
};

export default async function SuperDealPage() {
  const [products, imageOverrides] = await Promise.all([getSharedProducts(), getProductImageMap()]);
  const superDealProducts = products.filter((product) => product.brand === "Super Deal");

  return (
    <main className="min-h-screen bg-slate-50/40">
      <section className="border-b border-slate-200 bg-gradient-to-b from-brand-soft/70 to-slate-50 py-10 sm:py-14">
        <div className="container-x">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/" className="hover:text-brand">Home</Link>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
            <Link href="/#brands" className="hover:text-brand">Brands</Link>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
            <span className="font-semibold text-slate-800">Super Deal</span>
          </nav>
          <p className="text-xs font-bold uppercase tracking-widest text-brand">{superDealProducts.length} products</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl lg:text-5xl">Super Deal Products</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">Browse Super Deal office and school stationery. View product details and request a wholesale quote from our Riyadh team.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:justify-between sm:p-5">
            <p className="text-sm font-semibold text-slate-900">Get 10% off with Super Deal — contact us through this website to request the offer.</p>
            <Link href="/enquiry?offer=super-deal" className="btn-primary shrink-0">Request the 10% offer</Link>
          </div>
        </div>
      </section>
      <section className="container-x py-8 sm:py-12" aria-label="Super Deal product catalogue">
        <Suspense fallback={<p className="py-20 text-center text-sm text-slate-500">Loading Super Deal products...</p>}>
          <ProductGrid products={superDealProducts} imageOverrides={imageOverrides} showFilters={false} />
        </Suspense>
      </section>
    </main>
  );
}
