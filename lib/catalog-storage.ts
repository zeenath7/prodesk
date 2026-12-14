import { cache } from "react";
import { products } from "@/data/catalog";
import { getProductCategorySlug } from "@/data/catalog";
import { company, type CompanyInfo } from "@/data/company";
import type { Product } from "@/types";
import { getSql } from "@/lib/admin-auth";

const removedProductSlugs = new Set(["deli-et081-paper-shredder"]);

export async function getSharedProducts(): Promise<Product[]> {
  const sql = getSql();
  if (!sql) return products.filter((product) => !removedProductSlugs.has(product.slug));
  try {
    await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`INSERT INTO site_content (content_key, content) VALUES ('products', ${JSON.stringify(products)}::jsonb) ON CONFLICT (content_key) DO NOTHING`;
    const rows = await sql`
      SELECT content,
        EXISTS (SELECT 1 FROM site_content WHERE content_key = 'migration:super-deal-correction-fluid-set') AS correction_migrated
      FROM site_content WHERE content_key = 'products' LIMIT 1
    `;
    let value = rows[0]?.content as Product[] | undefined;
    if (!Array.isArray(value)) return products.filter((product) => !removedProductSlugs.has(product.slug));
    // Add new products once to existing admin-managed catalogues. Each marker
    // lets an admin remove the item later without it being restored on read.
    for (const slug of ["super-deal-correction-fluid-set"]) {
      const addition = products.find((product) => product.slug === slug);
      if (!addition || rows[0]?.correction_migrated) continue;
      const migrated = await sql`
        WITH claim AS (
          INSERT INTO site_content (content_key, content)
          VALUES (${`migration:${slug}`}, 'true'::jsonb)
          ON CONFLICT (content_key) DO NOTHING
          RETURNING content_key
        )
        UPDATE site_content
        SET content = ${JSON.stringify([addition])}::jsonb || content, updated_at = NOW()
        WHERE content_key = 'products'
          AND EXISTS (SELECT 1 FROM claim)
          AND NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements(content) AS item(value)
            WHERE item.value->>'slug' = ${slug}
          )
        RETURNING content
      `;
      if (migrated[0]?.content) value = migrated[0].content as Product[];
    }
    // Repair products saved before the category slug was corrected in the source catalogue.
    const filtered = value.filter((product) => !removedProductSlugs.has(product.slug));
    const normalized = filtered.map((product) => {
      const category = getProductCategorySlug(product);
      const items = Array.isArray(product.items) ? product.items : [];
      const brand = product.brand === "Delux" ? "Deluxe" : product.brand;
      return category !== product.category || items !== product.items || brand !== product.brand ? { ...product, category, items, brand } : product;
    });
    if (normalized.length !== value.length || normalized.some((product, index) => product !== value[index])) {
      await saveSharedProducts(normalized);
    }
    return normalized;
  } catch {
    return products.filter((product) => !removedProductSlugs.has(product.slug));
  }
}

export async function saveSharedProducts(value: Product[]): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Neon database is not configured.");
  await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  const activeProducts = value.filter((product) => !removedProductSlugs.has(product.slug));
  await sql`INSERT INTO site_content (content_key, content) VALUES ('products', ${JSON.stringify(activeProducts)}::jsonb) ON CONFLICT (content_key) DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`;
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
