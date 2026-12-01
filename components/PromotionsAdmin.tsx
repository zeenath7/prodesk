"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUp, Check, CirclePlus, ImagePlus, Loader2, Pencil, Save, Trash2, X } from "lucide-react";
import type { Promotion } from "@/lib/promotions";

const blankPromotion = (): Promotion => ({
  id: crypto.randomUUID(), title: "", description: "", imageUrl: "", imageAlt: "",
  buttonLabel: "", href: "/", active: true,
  showInBanner: false, showInPopup: false, showInHighlights: true,
});

export default function PromotionsAdmin() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [draft, setDraft] = useState<Promotion | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    fetch("/api/admin/promotions", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Could not load promotions.");
        setPromotions(data.promotions);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load promotions."))
      .finally(() => setLoading(false));
  }, []);

  function fail(reason: unknown) {
    setError(reason instanceof Error ? reason.message : "Something went wrong.");
    requestAnimationFrame(() => errorRef.current?.focus());
  }

  async function persist(next: Promotion[]) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/promotions", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ promotions: next }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save promotions.");
      setPromotions(data.promotions);
      setMessage("Saved. The homepage is updated.");
      return true;
    } catch (reason) {
      fail(reason);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function saveDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const next = promotions.map((item) => item.id === draft.id ? draft : ({
      ...item,
      showInBanner: draft.active && draft.showInBanner ? false : item.showInBanner,
      showInPopup: draft.active && draft.showInPopup ? false : item.showInPopup,
    }));
    if (!next.some((item) => item.id === draft.id)) next.push(draft);
    if (await persist(next)) setDraft(null);
  }

  async function remove(item: Promotion) {
    if (!window.confirm(`Delete "${item.title}" from the homepage promotions?`)) return;
    await persist(promotions.filter((promotion) => promotion.id !== item.id));
  }

  async function move(index: number, direction: -1 | 1) {
    const next = [...promotions];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    await persist(next);
  }

  async function upload(file: File) {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/admin/promotions/image", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Image upload failed.");
      setDraft((current) => current && ({ ...current, imageUrl: data.url, imageAlt: current.imageAlt || current.title }));
    } catch (reason) {
      fail(reason);
    } finally {
      setUploading(false);
    }
  }

  const update = (changes: Partial<Promotion>) => setDraft((current) => current ? { ...current, ...changes } : current);

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-x flex min-h-20 flex-wrap items-center justify-between gap-4 py-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">ProDesk admin</p><h1 className="mt-1 text-2xl font-bold">Deals &amp; highlights</h1></div>
          <Link href="/admin" className="btn-outline"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Admin workspace</Link>
        </div>
      </header>

      <div className="container-x space-y-6 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-xl font-bold">Homepage promotions</h2><p className="mt-1 max-w-2xl text-sm text-slate-600">Add image highlights and choose whether a deal also appears in the top banner or opening popup. Only one active banner and popup can run at a time.</p></div>
          <button type="button" onClick={() => { setDraft(blankPromotion()); setError(""); setMessage(""); }} disabled={loading || saving || !!draft || promotions.length >= 20} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"><CirclePlus className="h-4 w-4" aria-hidden="true" /> Add promotion</button>
        </div>
        {error && <p ref={errorRef} tabIndex={-1} role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p>}
        {message && <p role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"><Check className="h-4 w-4" aria-hidden="true" /> {message}</p>}
        {loading && <p className="text-sm text-slate-600">Loading promotions…</p>}

        {draft && <form onSubmit={saveDraft} className="space-y-5 rounded-2xl border border-brand/30 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-start justify-between gap-3"><div><h2 className="text-xl font-bold">{promotions.some((item) => item.id === draft.id) ? "Edit promotion" : "Add promotion"}</h2><p className="text-sm text-slate-500">Changes appear on the homepage after you save.</p></div><button type="button" onClick={() => setDraft(null)} disabled={saving || uploading} aria-label="Close promotion editor" className="rounded-lg p-2 hover:bg-slate-100"><X className="h-5 w-5" /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Title <input required maxLength={120} value={draft.title} onChange={(e) => update({ title: e.target.value })} className="input mt-1 w-full" /></label>
            <label className="block text-sm font-semibold">Button text <input required maxLength={80} value={draft.buttonLabel} onChange={(e) => update({ buttonLabel: e.target.value })} placeholder="View product" className="input mt-1 w-full" /></label>
            <label className="block text-sm font-semibold sm:col-span-2">Description <textarea required maxLength={360} rows={3} value={draft.description} onChange={(e) => update({ description: e.target.value })} className="input mt-1 w-full" /></label>
            <label className="block text-sm font-semibold sm:col-span-2">Button destination <input required maxLength={300} value={draft.href} onChange={(e) => update({ href: e.target.value })} placeholder="/products or /enquiry?offer=..." className="input mt-1 w-full" /><span className="mt-1 block text-xs font-normal text-slate-500">Use an internal path starting with /, such as /products/example.</span></label>
          </div>
          <fieldset className="rounded-xl border border-slate-200 p-4"><legend className="px-1 text-sm font-bold">Where to show it</legend><div className="grid gap-3 sm:grid-cols-2">
            {([
              ["active", "Active — visible to visitors"],
              ["showInHighlights", "Image highlights"],
              ["showInBanner", "Top offer banner"],
              ["showInPopup", "Opening popup (once per browser tab)"],
            ] as const).map(([key, label]) => <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg bg-slate-50 px-3 text-sm font-medium"><input type="checkbox" checked={draft[key]} onChange={(e) => update({ [key]: e.target.checked })} className="h-4 w-4 accent-brand" /> {label}</label>)}
          </div></fieldset>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-start">
            <div className="space-y-4">
              <label className="block text-sm font-semibold">Image (required for highlights) <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading || saving} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ""; }} className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-soft file:px-4 file:py-2 file:font-semibold file:text-brand" /></label>
              {uploading && <p role="status" className="flex items-center gap-2 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" /> Uploading image…</p>}
              <label className="block text-sm font-semibold">Image description <input maxLength={180} required={draft.showInHighlights} value={draft.imageAlt} onChange={(e) => update({ imageAlt: e.target.value })} placeholder="Describe what the image shows" className="input mt-1 w-full" /></label>
              {draft.imageUrl && <button type="button" onClick={() => update({ imageUrl: "", imageAlt: "" })} className="text-sm font-semibold text-rose-700 hover:underline">Remove image from this promotion</button>}
            </div>
            <div className="flex min-h-36 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
              {draft.imageUrl ? <Image unoptimized src={draft.imageUrl} alt={draft.imageAlt || "Preview"} width={560} height={360} className="max-h-56 w-full object-contain" /> : <div className="text-center text-slate-400"><ImagePlus className="mx-auto h-9 w-9" aria-hidden="true" /><p className="mt-2 text-sm">Image preview</p></div>}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5"><button type="submit" disabled={saving || uploading} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save promotion</button><button type="button" disabled={saving || uploading} onClick={() => setDraft(null)} className="btn-outline disabled:opacity-50">Cancel</button></div>
        </form>}

        {!loading && <div className="grid gap-4 lg:grid-cols-2">
          {promotions.map((item, index) => <article key={item.id} className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
            <div className="flex h-28 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50 sm:w-32">{item.imageUrl ? <Image unoptimized src={item.imageUrl} alt={item.imageAlt || ""} width={160} height={120} className="h-full w-full object-contain" /> : <ImagePlus className="h-8 w-8 text-slate-300" aria-hidden="true" />}</div>
            <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="font-bold text-slate-900">{item.title}</h3><span className={`shrink-0 rounded px-2 py-1 text-xs font-semibold ${item.active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{item.active ? "Active" : "Hidden"}</span></div><p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p><p className="mt-2 text-xs text-slate-500">{[item.showInHighlights && "Highlights", item.showInBanner && "Banner", item.showInPopup && "Popup"].filter(Boolean).join(" · ") || "No placement selected"}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button type="button" disabled={saving || !!draft} onClick={() => { setDraft({ ...item }); setMessage(""); }} className="btn-outline !min-h-9 !px-3 text-xs"><Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit</button>
                <button type="button" disabled={saving || !!draft} onClick={() => void remove(item)} aria-label={`Delete ${item.title}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete</button>
                <button type="button" disabled={saving || !!draft || index === 0} onClick={() => void move(index, -1)} aria-label={`Move ${item.title} up`} className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" disabled={saving || !!draft || index === promotions.length - 1} onClick={() => void move(index, 1)} aria-label={`Move ${item.title} down`} className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
              </div>
            </div>
          </article>)}
          {promotions.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">No promotions yet. Add one to publish a highlight, banner or popup.</p>}
        </div>}
      </div>
    </main>
  );
}
