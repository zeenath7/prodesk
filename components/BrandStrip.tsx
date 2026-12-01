"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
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

export default function BrandStrip({ brands, productBrands }: { brands: Brand[]; productBrands: string[] }) {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const catalogueBrands = new Set([...brands.map((brand) => brand.name), ...productBrands]);

  useEffect(() => {
    const marquee = marqueeRef.current;
    if (!marquee) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const firstGroup = marquee.querySelector<HTMLElement>(".brand-marquee-group");
    let groupWidth = firstGroup?.offsetWidth ?? 0;
    let visible = false;
    let hovered = false;
    let touching = false;
    let pauseUntil = 0;
    let lastFrame = 0;
    let frame = 0;

    const pause = () => { pauseUntil = performance.now() + 3000; };
    const onPointerDown = () => { touching = true; pause(); };
    const onPointerUp = () => {
      if (touching) pause();
      touching = false;
    };
    const onPointerEnter = (event: PointerEvent) => { if (event.pointerType === "mouse") hovered = true; };
    const onPointerLeave = () => { hovered = false; };
    const advance = (now: number) => {
      if (lastFrame && visible && !reducedMotion.matches && !document.hidden && !touching && !hovered && now >= pauseUntil && !marquee.matches(":focus-within") && groupWidth) {
        // Move the scroll container itself so users can still swipe the logos.
        marquee.scrollLeft += Math.min(now - lastFrame, 50) * 0.035;
        if (marquee.scrollLeft >= groupWidth) marquee.scrollLeft -= groupWidth;
      }
      lastFrame = now;
      frame = requestAnimationFrame(advance);
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    const resizeObserver = new ResizeObserver(() => { groupWidth = firstGroup?.offsetWidth ?? 0; });
    observer.observe(marquee);
    if (firstGroup) resizeObserver.observe(firstGroup);
    marquee.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    marquee.addEventListener("pointerenter", onPointerEnter);
    marquee.addEventListener("pointerleave", onPointerLeave);
    marquee.addEventListener("wheel", pause, { passive: true });
    frame = requestAnimationFrame(advance);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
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
      <div>
        <h3 className="text-base font-bold text-slate-900 sm:text-lg">Explore our brands</h3>
        <p className="mt-1 text-xs text-slate-500">A closer look at the brands in our range</p>
      </div>
      <div ref={marqueeRef} className="brand-marquee mt-5" tabIndex={0} role="group" aria-label="Brand logos moving right to left; swipe or use arrow keys to browse">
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
