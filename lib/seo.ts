import { categories, products } from "@/data/catalog";

export const SITE_URL = "https://prodeskonline.com";
export const SITE_NAME = "ProDesk Office Stationery";
export const SITE_LOCALE = "en_SA";
export const SITE_HTML_LANG = "en-SA";

/** Live catalogue size — single source of truth so UI copy, metadata and sitemap never drift. */
export const PRODUCT_COUNT = products.length;
export const CATEGORY_COUNT = categories.length;

/** Marketing display count used in customer-facing copy (hero, about stats, metadata). */
export const MARKETING_PRODUCT_COUNT = "180+";

export const SITE_KEYWORDS = [
  "office stationery Riyadh",
  "school supplies Saudi Arabia",
  "wholesale stationery KSA",
  "office supplies distributor Riyadh",
  "filing systems Saudi Arabia",
  "whiteboards Riyadh",
  "Super Deal distributor",
  "Deluxe stationery Saudi Arabia",
  "Azmak stationery",
  "bulk stationery quote Riyadh",
  "tender stationery supply Saudi Arabia",
  "ZATCA compliant stationery supplier",
];
