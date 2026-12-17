export type TotalAssetUsCategory = "stock" | "reit";

export const TOTAL_ASSET_US_CATEGORIES: readonly TotalAssetUsCategory[] = [
  "stock",
  "reit",
] as const;

export const TOTAL_ASSET_US_CATEGORY_TITLES: Record<TotalAssetUsCategory, string> = {
  stock: "Totais por Stocks US",
  reit: "Totais por REITs US",
};

export function isTotalAssetUsCategory(value: string): value is TotalAssetUsCategory {
  return (TOTAL_ASSET_US_CATEGORIES as readonly string[]).includes(value);
}
