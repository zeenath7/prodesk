"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Promotion } from "@/lib/promotions";

export default function FeaturedHighlights({ promotions }: { promotions: Promotion[] }) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const highlights = promotions.filter((item) => item.active && item.showInHighlights);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || highlights.length < 2) return;

    const group = carousel.querySelector<HTMLElement>(".highlight-group");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let groupWidth = group?.offsetWidth ?? 0;
    let visible = false;
    let touching = false;
    let hovered = false;
    let pauseUntil = 0;
    let lastFrame = 0;
    let frame = 0;

    const pause = () => { pauseUntil = performance.now() + 3000; };
    const onPointerDown = () => { touching = true; pause(); };
    const onPointerUp = () => { if (touching) pause(); touching = false; };
    const onPointerEnter = (event: PointerEvent) => { if (event.pointerType === "mouse") hovered = true; };
    const onPointerLeave = () => { hovered = false; };
    const measure = () => {
      const previousWidth = groupWidth;
      groupWidth = group?.offsetWidth ?? 0;
      if (groupWidth && groupWidth !== previousWidth) carousel.scrollLeft = groupWidth;
    };
    const advance = (now: number) => {
      if (lastFrame && visible && !reducedMotion.matches && !document.hidden && !touching && !hovered && now >= pauseUntil && !carousel.matches(":focus-within") && groupWidth) {
        carousel.scrollLeft -= Math.min(now - lastFrame, 50) * 0.025;
        if (carousel.scrollLeft <= 0) carousel.scrollLeft += groupWidth;
      }
      lastFrame = now;
      frame = requestAnimationFrame(advance);
    };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    const resizeObserver = new ResizeObserver(measure);
    observer.observe(carousel);
    if (group) resizeObserver.observe(group);
    measure();
    carousel.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    carousel.addEventListener("pointerenter", onPointerEnter);
    carousel.addEventListener("pointerleave", onPointerLeave);
    carousel.addEventListener("wheel", pause, { passive: true });
    frame = requestAnimationFrame(advance);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      carousel.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      carousel.removeEventListener("pointerenter", onPointerEnter);
      carousel.removeEventListener("pointerleave", onPointerLeave);
      carousel.removeEventListener("wheel", pause);
    };
  }, [highlights.length]);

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
      <div ref={carouselRef} className="highlight-carousel flex overflow-x-auto pb-3" tabIndex={0} role="group" aria-label="Featured products moving left to right; swipe or use arrow keys to browse">
        {Array.from({ length: highlights.length > 1 ? 2 : 1 }, (_, copy) => (
          <div key={copy} className="highlight-group flex shrink-0 gap-4 pr-4">
            {highlights.map((item, index) => (
              <article key={item.id} className="flex shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" aria-label={`View full image of ${item.title}`} className="block overflow-hidden bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                  <Image unoptimized src={item.imageUrl} alt={item.imageAlt} width={1600} height={1300} sizes="(max-width: 640px) 86vw, (max-width: 768px) 45vw, 30vw" loading={copy === 0 && index === 0 ? "eager" : "lazy"} className="h-44 w-full object-contain sm:h-48 md:h-52" />
                </a>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600">{item.description}</p>
                  <Link href={item.href} className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-bold text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                    {item.buttonLabel} <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
