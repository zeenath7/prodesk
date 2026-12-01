import { cache } from "react";
import { products } from "@/data/catalog";
import { getProductCategorySlug } from "@/data/catalog";
import { company, type CompanyInfo } from "@/data/company";
import type { Product } from "@/types";
import { getSql } from "@/lib/admin-auth";

export async function getSharedProducts(): Promise<Product[]> {
  const sql = getSql();
  if (!sql) return products;
  try {
    await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`INSERT INTO site_content (content_key, content) VALUES ('products', ${JSON.stringify(products)}::jsonb) ON CONFLICT (content_key) DO NOTHING`;
    const rows = await sql`SELECT content FROM site_content WHERE content_key = 'products' LIMIT 1`;
    let value = rows[0]?.content as Product[] | undefined;
    if (!Array.isArray(value)) return products;
    // Add the newly published shredder once to existing admin-managed catalogues.
    // The marker means an admin can remove it later without it being re-added.
    const shredder = products.find((product) => product.slug === "deli-et081-paper-shredder");
    if (shredder && !value.some((product) => product.slug === shredder.slug)) {
      const migrated = await sql`
        WITH claim AS (
          INSERT INTO site_content (content_key, content)
          VALUES ('migration:deli-et081-paper-shredder', 'true'::jsonb)
          ON CONFLICT (content_key) DO NOTHING
          RETURNING content_key
        )
        UPDATE site_content
        SET content = content || ${JSON.stringify([shredder])}::jsonb, updated_at = NOW()
        WHERE content_key = 'products'
          AND EXISTS (SELECT 1 FROM claim)
          AND NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements(content) AS item(value)
            WHERE item.value->>'slug' = ${shredder.slug}
          )
        RETURNING content
      `;
      if (migrated[0]?.content) value = migrated[0].content as Product[];
    }
    // Repair products saved before the category slug was corrected in the source catalogue.
    const normalized = value.map((product) => {
      const category = getProductCategorySlug(product);
      const items = Array.isArray(product.items) ? product.items : [];
      const brand = product.brand === "Delux" ? "Deluxe" : product.brand;
      return category !== product.category || items !== product.items || brand !== product.brand ? { ...product, category, items, brand } : product;
    });
    if (normalized.some((product, index) => product !== value[index])) {
      await saveSharedProducts(normalized);
    }
    return normalized;
  } catch {
    return products;
  }
}

export async function saveSharedProducts(value: Product[]): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Neon database is not configured.");
  await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`INSERT INTO site_content (content_key, content) VALUES ('products', ${JSON.stringify(value)}::jsonb) ON CONFLICT (content_key) DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`;
}

async function readContent(key: string): Promise<unknown> {
  const sql = getSql();
  if (!sql) throw new Error("Neon database is not configured.");
  await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  const rows = await sql`SELECT content FROM site_content WHERE content_key = ${key} LIMIT 1`;
  return (rows[0] as { content: unknown } | undefined)?.content ?? null;
}

async function writeContent(key: string, value: unknown): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Neon database is not configured.");
  await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`INSERT INTO site_content (content_key, content) VALUES (${key}, ${JSON.stringify(value)}::jsonb) ON CONFLICT (content_key) DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`;
}

/** Shared company profile. Request-memoized; falls back to static data without Neon. */
export const getSharedCompany = cache(async (): Promise<CompanyInfo> => {
  try {
    const stored = await readContent("company");
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return company;
    const overlay: Partial<CompanyInfo> = {};
    for (const [key, value] of Object.entries(stored as Record<string, unknown>)) {
      if (typeof value === "string" && key in company && value.trim()) {
        (overlay as Record<string, string>)[key] = value;
      }
    }
    // Normalize values saved by older versions without replacing a custom admin edit.
    if (overlay.branch2Phone === "+966 0595 223 621") overlay.branch2Phone = company.branch2Phone;
    return { ...company, ...overlay };
  } catch {
    return company;
  }
});

export async function saveSharedCompany(value: CompanyInfo): Promise<void> {
  await writeContent("company", value);
}
