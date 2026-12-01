"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Tag, X } from "lucide-react";
import type { Promotion } from "@/lib/promotions";

const offerSeenKey = "prodesk-super-deal-offer-seen";

export default function OfferPopup({ promotion }: { promotion: Promotion | null }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!promotion) return;
    try {
      if (sessionStorage.getItem(`${offerSeenKey}-${promotion.id}`)) return;
    } catch {
      // The offer can still be shown when browser storage is unavailable.
    }
    setOpen(true);
  }, [promotion?.id]);

  const dismiss = () => {
    try {
      if (promotion) sessionStorage.setItem(`${offerSeenKey}-${promotion.id}`, "1");
    } catch {
      // Closing the dialog must work even when storage is unavailable.
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      } else if (event.key === "Tab") {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open]);

  if (!open || !promotion) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" aria-hidden="true" onClick={dismiss} />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="offer-title" aria-describedby="offer-description" className="relative w-full max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-2xl sm:p-8">
        <button ref={closeButtonRef} type="button" onClick={dismiss} aria-label="Close offer" className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        {promotion.imageUrl ? <Image unoptimized src={promotion.imageUrl} alt={promotion.imageAlt || ""} width={480} height={300} className="mb-5 max-h-48 w-full rounded-lg object-contain" /> : <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-amber-200 text-amber-900"><Tag className="h-6 w-6" aria-hidden="true" /></span>}
        <h2 id="offer-title" className="pr-8 text-2xl font-extrabold text-slate-900 sm:text-3xl">{promotion.title}</h2>
        <p id="offer-description" className="mt-3 text-base leading-relaxed text-slate-700">{promotion.description}</p>
        <Link href={promotion.href} onClick={dismiss} className="btn-primary mt-7 w-full sm:w-auto">
          {promotion.buttonLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
