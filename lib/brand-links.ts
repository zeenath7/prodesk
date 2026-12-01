export function brandHref(name: string): string {
  return name === "Super Deal" ? "/brands/super-deal" : `/products?brand=${encodeURIComponent(name)}`;
}
