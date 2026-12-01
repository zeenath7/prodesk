import { getSql } from "@/lib/admin-auth";

export interface Promotion {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  buttonLabel: string;
  href: string;
  active: boolean;
  showInBanner: boolean;
  showInPopup: boolean;
  showInHighlights: boolean;
}

export const defaultPromotions: Promotion[] = [
  {
    id: "super-deal-offer",
    title: "Get 10% off with Super Deal",
    description: "View Super Deal products and contact us to request your 10% discount.",
    imageUrl: "",
    imageAlt: "",
    buttonLabel: "View Super Deal products",
    href: "/brands/super-deal",
    active: true,
    showInBanner: true,
    showInPopup: true,
    showInHighlights: false,
  },
  {
    id: "super-deal-diary",
    title: "Super Deal 2027 Yearly Diary",
    description: "Plan the year ahead with Super Deal.",
    imageUrl: "/highlights/super-deal-diary-2027.jpeg",
    imageAlt: "Super Deal 2027 yearly diary in black and brown, with an open view of its dated pages",
    buttonLabel: "View Super Deal products",
    href: "/brands/super-deal",
    active: true,
    showInBanner: false,
    showInPopup: false,
    showInHighlights: true,
  },
  {
    id: "deli-et081",
    title: "Deli ET081 Paper Shredder",
    description: "Auto-feed paper shredder with a 26L bin and up to 60 minutes of continuous shredding.",
    imageUrl: "/highlights/deli-et081-shredder.jpeg",
    imageAlt: "Deli ET081 white paper shredder and its product specifications",
    buttonLabel: "View ET081 details",
    href: "/products/deli-et081-paper-shredder",
    active: true,
    showInBanner: false,
    showInPopup: false,
    showInHighlights: true,
  },
  {
    id: "super-deal-correction-fluid-set",
    title: "Super Deal Correction Fluid Set",
    description: "Quick-drying white correction fluid, 12 ml bottles supplied as a set of 12.",
    imageUrl: "/highlights/super-deal-correction-fluid-set.jpeg",
    imageAlt: "Super Deal SD674 correction fluid set, showing the 12 ml bottles and carton packaging",
    buttonLabel: "View product details",
    href: "/products/super-deal-correction-fluid-set",
    active: true,
    showInBanner: false,
    showInPopup: false,
    showInHighlights: true,
  },
];

export function validatePromotions(input: unknown): Promotion[] {
  if (!Array.isArray(input) || input.length > 20) throw new Error("Add no more than 20 promotions.");
  const ids = new Set<string>();
  const clean = input.map((item: unknown) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Invalid promotion.");
    const entry = item as Record<string, unknown>;
    const text = (field: string, max: number) => {
      if (typeof entry[field] !== "string" || entry[field].length > max) throw new Error(`Invalid ${field}.`);
      return (entry[field] as string).trim();
    };
    const flag = (field: string) => {
      if (typeof entry[field] !== "boolean") throw new Error(`Invalid ${field}.`);
      return entry[field] as boolean;
    };
    const id = text("id", 80);
    const title = text("title", 120);
    const description = text("description", 360);
    const imageUrl = text("imageUrl", 500);
    const imageAlt = text("imageAlt", 180);
    const buttonLabel = text("buttonLabel", 80);
    const href = text("href", 300);
    const active = flag("active");
    const showInBanner = flag("showInBanner");
    const showInPopup = flag("showInPopup");
    const showInHighlights = flag("showInHighlights");
    if (!/^[a-z0-9-]+$/.test(id) || ids.has(id)) throw new Error("Each promotion needs a unique ID.");
    ids.add(id);
    if (!title || !description || !buttonLabel || !href) throw new Error("Title, description, button text and destination are required.");
    if (!href.startsWith("/") || href.startsWith("//") || /[\\\s]/.test(href)) throw new Error("Destination must be an internal website path starting with /.");
    if (imageUrl && !(/^\/(?!\/)[^\\\s]*$/.test(imageUrl) || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[a-zA-Z0-9/._%-]+$/.test(imageUrl))) throw new Error("Upload an image or use an existing website image.");
    if (showInHighlights && (!imageUrl || !imageAlt)) throw new Error("Highlights need an image and image description.");
    return { id, title, description, imageUrl, imageAlt, buttonLabel, href, active, showInBanner, showInPopup, showInHighlights };
  });
  if (clean.filter((item) => item.active && item.showInPopup).length > 1) throw new Error("Only one active popup can be shown at a time.");
  if (clean.filter((item) => item.active && item.showInBanner).length > 1) throw new Error("Only one active banner can be shown at a time.");
  return clean;
}

export async function getPromotions(): Promise<Promotion[]> {
  const sql = getSql();
  if (!sql) return defaultPromotions;
  try {
    await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
    await sql`INSERT INTO site_content (content_key, content) VALUES ('promotions', ${JSON.stringify(defaultPromotions)}::jsonb) ON CONFLICT (content_key) DO NOTHING`;
    const rows = await sql`
      SELECT content,
        EXISTS (SELECT 1 FROM site_content WHERE content_key = 'migration:super-deal-correction-fluid-highlight') AS highlight_migrated
      FROM site_content WHERE content_key = 'promotions' LIMIT 1
    `;
    let value = rows[0]?.content;
    const addition = defaultPromotions.find((item) => item.id === "super-deal-correction-fluid-set");
    if (!rows[0]?.highlight_migrated && addition) {
      const migrated = await sql`
        WITH claim AS (
          INSERT INTO site_content (content_key, content)
          VALUES ('migration:super-deal-correction-fluid-highlight', 'true'::jsonb)
          ON CONFLICT (content_key) DO NOTHING
          RETURNING content_key
        )
        UPDATE site_content
        SET content = content || ${JSON.stringify([addition])}::jsonb, updated_at = NOW()
        WHERE content_key = 'promotions'
          AND EXISTS (SELECT 1 FROM claim)
          AND NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements(content) AS item(value)
            WHERE item.value->>'id' = ${addition.id}
          )
        RETURNING content
      `;
      if (migrated[0]?.content) value = migrated[0].content;
    }
    return validatePromotions(value);
  } catch {
    return defaultPromotions;
  }
}

export async function savePromotions(promotions: Promotion[]): Promise<void> {
  const sql = getSql();
  if (!sql) throw new Error("Neon database is not configured.");
  const clean = validatePromotions(promotions);
  await sql`CREATE TABLE IF NOT EXISTS site_content (content_key TEXT PRIMARY KEY, content JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`INSERT INTO site_content (content_key, content) VALUES ('promotions', ${JSON.stringify(clean)}::jsonb) ON CONFLICT (content_key) DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`;
}
