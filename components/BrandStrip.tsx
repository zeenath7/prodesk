"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Brand } from "@/types";
import { brandHref } from "@/lib/brand-links";

// Wordmarks follow the supplied reference. Only catalogue brands link to products.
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
  const marqueeRef = useRef<HTMLDivElement>(null);
  const pauseUntilRef = useRef(0);
  const catalogueBrands = new Set(brands.map((brand) => brand.name));

  const move = (direction: -1 | 1) => {
    const marquee = marqueeRef.current;
    const group = marquee?.querySelector<HTMLElement>(".brand-marquee-group");
    const item = group?.querySelector<HTMLElement>(".brand-marquee-item");
    if (!marquee || !group || !item) return;

    const step = item.offsetWidth + parseFloat(getComputedStyle(group).gap || "0");
    const groupWidth = group.offsetWidth;
    if (direction < 0 && marquee.scrollLeft < step / 2) marquee.scrollLeft += groupWidth;
    if (direction > 0 && marquee.scrollLeft >= groupWidth) marquee.scrollLeft -= groupWidth;
    marquee.scrollBy({ left: direction * step, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let hovered = false;
    let touching = false;

    const pause = () => { pauseUntilRef.current = performance.now() + 8000; };
    const onPointerDown = () => { touching = true; pause(); };
    const onPointerUp = () => {
      if (touching) pause();
      touching = false;
    };
    const onPointerEnter = (event: PointerEvent) => { if (event.pointerType === "mouse") hovered = true; };
    const onPointerLeave = () => { hovered = false; };
    const advance = () => {
      if (!visible || reducedMotion.matches || document.hidden || touching || hovered || performance.now() < pauseUntilRef.current || marquee.parentElement?.matches(":focus-within")) return;
      move(1);
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(marquee);
    marquee.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    marquee.addEventListener("pointerenter", onPointerEnter);
    marquee.addEventListener("pointerleave", onPointerLeave);
    marquee.addEventListener("wheel", pause, { passive: true });
    const timer = window.setInterval(advance, 3200);

    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      marquee.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      marquee.removeEventListener("pointerenter", onPointerEnter);
      marquee.removeEventListener("pointerleave", onPointerLeave);
      marquee.removeEventListener("wheel", pause);
    };
  }, []);

  return (
    <section aria-label="Brand logo carousel" className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">Explore our brands</h3>
          <p className="mt-1 text-xs text-slate-500">Slide through the brands in our range</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => { pauseUntilRef.current = performance.now() + 8000; move(-1); }} aria-label="Previous brand logos" className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
          <button type="button" onClick={() => { pauseUntilRef.current = performance.now() + 8000; move(1); }} aria-label="Next brand logos" className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-brand hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
        </div>
      </div>
      <div ref={marqueeRef} className="brand-marquee mt-5" tabIndex={0} role="group" aria-label="Brand logos, swipe or use the arrow buttons to browse">
        <div className="brand-marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="brand-marquee-group" aria-hidden={copy === 1 ? true : undefined}>
              {brandLogos.map((brand) => {
                const logo = <Image src={brand.image} alt={brand.name} width={160} height={64} className="h-12 w-32 object-contain sm:h-14 sm:w-36" />;
                return catalogueBrands.has(brand.name) ? (
                  <Link key={brand.name} href={brandHref(brand.name)} tabIndex={copy === 1 ? -1 : undefined} className="brand-marquee-item rounded-lg transition-colors hover:border-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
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
